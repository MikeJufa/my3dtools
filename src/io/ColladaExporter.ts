import * as THREE from 'three'

interface MeshEntry {
  gid: string   // geometry id
  nid: string   // node id
  name: string
  positions: number[]
  normals: number[]
  uvs: number[] | null
  triangleCount: number
  color: [number, number, number]
  opacity: number
}

export class ColladaExporter {
  /**
   * Export a list of root objects (walls, furniture, floor) to Collada (.dae) XML.
   * Objects with userData.noMaterial = true are skipped (handles, gizmos, grid).
   */
  export(objects: THREE.Object3D[]): string {
    const entries: MeshEntry[] = []
    let idx = 0

    for (const root of objects) {
      root.traverse(child => {
        if (!(child as THREE.Mesh).isMesh) return
        if (child.userData['noMaterial']) return
        const mesh = child as THREE.Mesh
        const entry = this.extractMesh(mesh, idx++)
        if (entry) entries.push(entry)
      })
    }

    return buildCollada(entries)
  }

  private extractMesh(mesh: THREE.Mesh, idx: number): MeshEntry | null {
    const geo = mesh.geometry
    const posAttr = geo.attributes['position']
    if (!posAttr || posAttr.count === 0) return null

    // World transform
    mesh.updateWorldMatrix(true, false)
    const mw = mesh.matrixWorld
    const nm = new THREE.Matrix3().getNormalMatrix(mw)

    // Material color
    const mat = Array.isArray(mesh.material) ? mesh.material[0]! : mesh.material
    let color: [number, number, number] = [0.8, 0.8, 0.8]
    let opacity = 1.0
    if ('color' in mat && (mat as THREE.MeshStandardMaterial).color) {
      const c = (mat as THREE.MeshStandardMaterial).color
      color = [c.r, c.g, c.b]
    }
    if ('opacity' in mat) opacity = (mat as THREE.MeshStandardMaterial).opacity ?? 1.0

    // Expand indexed geometry into flat triangle list
    const positions: number[] = []
    const normals: number[] = []
    const uvs: number[] = []
    const hasNorm = !!geo.attributes['normal']
    const hasUv   = !!geo.attributes['uv']

    const v3  = new THREE.Vector3()
    const add3 = (arr: number[], v: THREE.Vector3) => arr.push(v.x, v.y, v.z)
    const add2 = (arr: number[], u: number, v2: number) => arr.push(u, v2)

    const pushVertex = (i: number) => {
      v3.fromBufferAttribute(posAttr, i)
      v3.applyMatrix4(mw)
      add3(positions, v3)

      if (hasNorm) {
        v3.fromBufferAttribute(geo.attributes['normal']!, i)
        v3.applyMatrix3(nm).normalize()
        add3(normals, v3)
      } else {
        add3(normals, new THREE.Vector3(0, 1, 0))
      }

      if (hasUv) {
        const uvAttr = geo.attributes['uv']!
        add2(uvs, uvAttr.getX(i), 1.0 - uvAttr.getY(i)) // flip V for Collada
      }
    }

    if (geo.index) {
      const ix = geo.index.array
      for (let i = 0; i < ix.length; i++) pushVertex(ix[i]!)
    } else {
      for (let i = 0; i < posAttr.count; i++) pushVertex(i)
    }

    const triangleCount = positions.length / 9

    return {
      gid: `geom-${idx}`,
      nid: `node-${idx}`,
      name: mesh.name || `mesh${idx}`,
      positions, normals,
      uvs: hasUv ? uvs : null,
      triangleCount,
      color, opacity
    }
  }
}

// ─── XML builder ─────────────────────────────────────────────────────────────

function f(n: number): string { return n.toFixed(6) }

function buildCollada(entries: MeshEntry[]): string {
  const now = new Date().toISOString()
  const parts: string[] = []

  parts.push(`<?xml version="1.0" encoding="utf-8"?>`)
  parts.push(`<COLLADA xmlns="http://www.collada.org/2005/11/COLLADASchema" version="1.4.1">`)
  parts.push(`<asset>`)
  parts.push(`  <contributor><author>My3DTools</author></contributor>`)
  parts.push(`  <created>${now}</created><modified>${now}</modified>`)
  parts.push(`  <unit name="meter" meter="1"/><up_axis>Y_UP</up_axis>`)
  parts.push(`</asset>`)

  // Effects & Materials
  parts.push(`<library_effects>`)
  for (const e of entries) {
    const [r, g, b] = e.color
    parts.push(`<effect id="eff-${e.gid}"><profile_COMMON><technique sid="common">`)
    parts.push(`<phong>`)
    parts.push(`  <diffuse><color sid="diffuse">${f(r)} ${f(g)} ${f(b)} ${f(e.opacity)}</color></diffuse>`)
    parts.push(`  <specular><color>0.2 0.2 0.2 1</color></specular>`)
    parts.push(`  <shininess><float>16</float></shininess>`)
    parts.push(`  <transparency><float>${f(1 - e.opacity)}</float></transparency>`)
    parts.push(`</phong>`)
    parts.push(`</technique></profile_COMMON></effect>`)
  }
  parts.push(`</library_effects>`)

  parts.push(`<library_materials>`)
  for (const e of entries) {
    parts.push(`<material id="mat-${e.gid}" name="${e.name}">`)
    parts.push(`  <instance_effect url="#eff-${e.gid}"/>`)
    parts.push(`</material>`)
  }
  parts.push(`</library_materials>`)

  // Geometries
  parts.push(`<library_geometries>`)
  for (const e of entries) {
    const vertCount = e.positions.length / 3
    parts.push(`<geometry id="${e.gid}" name="${e.name}"><mesh>`)

    // Positions
    parts.push(`<source id="${e.gid}-pos">`)
    parts.push(`<float_array id="${e.gid}-pos-arr" count="${e.positions.length}">${e.positions.map(f).join(' ')}</float_array>`)
    parts.push(`<technique_common><accessor source="#${e.gid}-pos-arr" count="${vertCount}" stride="3">`)
    parts.push(`<param name="X" type="float"/><param name="Y" type="float"/><param name="Z" type="float"/>`)
    parts.push(`</accessor></technique_common></source>`)

    // Normals
    parts.push(`<source id="${e.gid}-norm">`)
    parts.push(`<float_array id="${e.gid}-norm-arr" count="${e.normals.length}">${e.normals.map(f).join(' ')}</float_array>`)
    parts.push(`<technique_common><accessor source="#${e.gid}-norm-arr" count="${vertCount}" stride="3">`)
    parts.push(`<param name="X" type="float"/><param name="Y" type="float"/><param name="Z" type="float"/>`)
    parts.push(`</accessor></technique_common></source>`)

    // UVs
    if (e.uvs) {
      const uvCount = e.uvs.length / 2
      parts.push(`<source id="${e.gid}-uv">`)
      parts.push(`<float_array id="${e.gid}-uv-arr" count="${e.uvs.length}">${e.uvs.map(f).join(' ')}</float_array>`)
      parts.push(`<technique_common><accessor source="#${e.gid}-uv-arr" count="${uvCount}" stride="2">`)
      parts.push(`<param name="S" type="float"/><param name="T" type="float"/>`)
      parts.push(`</accessor></technique_common></source>`)
    }

    // Vertices
    parts.push(`<vertices id="${e.gid}-verts"><input semantic="POSITION" source="#${e.gid}-pos"/></vertices>`)

    // Triangles — sequential indices since we expanded to flat arrays
    const stride = e.uvs ? 3 : 2
    const pArr: number[] = []
    for (let i = 0; i < vertCount; i++) {
      if (e.uvs) pArr.push(i, i, i)
      else pArr.push(i, i)
    }

    let triTag = `<triangles count="${e.triangleCount}" material="mat-symbol">`
    triTag += `<input semantic="VERTEX" source="#${e.gid}-verts" offset="0"/>`
    triTag += `<input semantic="NORMAL" source="#${e.gid}-norm" offset="1"/>`
    if (e.uvs) triTag += `<input semantic="TEXCOORD" source="#${e.gid}-uv" offset="2" set="0"/>`
    triTag += `<p>${pArr.join(' ')}</p></triangles>`
    parts.push(triTag)

    parts.push(`</mesh></geometry>`)
  }
  parts.push(`</library_geometries>`)

  // Visual Scene
  parts.push(`<library_visual_scenes><visual_scene id="Scene" name="Scene">`)
  for (const e of entries) {
    parts.push(`<node id="${e.nid}" name="${e.name}" type="NODE">`)
    // Identity matrix (geometry already has world transform baked in)
    parts.push(`<matrix sid="transform">1 0 0 0  0 1 0 0  0 0 1 0  0 0 0 1</matrix>`)
    parts.push(`<instance_geometry url="#${e.gid}"><bind_material><technique_common>`)
    parts.push(`<instance_material symbol="mat-symbol" target="#mat-${e.gid}"/>`)
    parts.push(`</technique_common></bind_material></instance_geometry>`)
    parts.push(`</node>`)
  }
  parts.push(`</visual_scene></library_visual_scenes>`)

  parts.push(`<scene><instance_visual_scene url="#Scene"/></scene>`)
  parts.push(`</COLLADA>`)

  return parts.join('\n')
}
