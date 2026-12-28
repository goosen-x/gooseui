import assert from "node:assert/strict"
import test from "node:test"
import {createCore, localCatalog} from "../../lib/builder/core.ts"
const core=createCore(localCatalog)
test("independent localized projects and no silent migration",()=>{
 const a=core.createProject("local-business","ru")
 const b=core.createProject("local-business","ru")
 a.content.top.brand.name="changed"
 assert.notEqual(b.content.top.brand.name,"changed")
 assert.equal(core.createProject("local-business","en").locale,"en")
 assert.throws(()=>core.parseProject({...b,schemaVersion:2}),/unsupported_version/)
 assert.throws(()=>core.createProject("toString","ru"),/unknown_preset/)
})
test("a failed replacement preserves the input and only suggests allowed variants",()=>{
 const doc=core.createProject("local-business","ru")
 const before=structuredClone(doc)
 const restricted=createCore({...localCatalog,variants:localCatalog.variants.filter(v=>v.id!=="header-14")})
 assert.equal(restricted.listVariants("header").some(v=>v.id==="header-14"),false)
 const result=restricted.applyChange(doc,{type:"replace",id:"top",variant:"footer-02"})
 assert.equal(result.ok,false)
 assert.deepEqual(doc,before)
 assert.equal(result.value,doc)
 assert(!result.alternatives.includes("header-14"))
 assert.throws(()=>restricted.parseProject(core.applyChange(doc,{type:"replace",id:"top",variant:"header-14"}).value),/unavailable_variant/)
 assert.equal(core.checkVariant("hero-15",doc.content.start)[0].code,"missing_image")
})
