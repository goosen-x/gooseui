import assert from "node:assert/strict"
import test from "node:test"
import { withFixture } from "./browser-fixture.mjs"

const fixture = `import {MessageScroller,MessageScrollerViewport,MessageScrollerContent,MessageScrollerJump, useMessageScroller} from "@/registry/gooseui/ui/message-scroller";
function Target(){const {scrollToMessage}=useMessageScroller();return <button onClick={()=>scrollToMessage("m5")}>Go to fifth</button>}
function Fixture(){const [rows,setRows]=React.useState(Array.from({length:24},(_,i)=>({id:"m"+i,text:"Message "+i}))); const [mounted,setMounted]=React.useState(true);return <><button onClick={()=>setRows(r=>[...r,{id:"m"+r.length,text:"New"}])}>Append</button><button onClick={()=>setRows(r=>r.map((v,i)=>i===r.length-1?{...v,text:v.text+" streamed".repeat(150)}:v))}>Stream</button><button onClick={()=>setRows(r=>[{id:"old",text:"Earlier"},...r])}>Prepend</button><button onClick={()=>setMounted(false)}>Unmount</button>{mounted&&<MessageScroller><MessageScrollerViewport aria-label="Transcript" style={{height:"12rem"}}><MessageScrollerContent>{rows.map(r=><div key={r.id} data-message-id={r.id} style={{minHeight:"3rem"}}>{r.text}</div>)}</MessageScrollerContent></MessageScrollerViewport><MessageScrollerJump>Latest</MessageScrollerJump><Target/></MessageScroller>}</>}`
const metrics = page => page.getByRole("region",{name:"Transcript"}).evaluate(el=>({top:el.scrollTop,gap:el.scrollHeight-el.clientHeight-el.scrollTop}))

test("initial transcript and appended/streamed content follow only when pinned; prepend keeps anchor", async()=>{
 await withFixture(fixture,async page=>{
  assert.ok((await metrics(page)).gap<2)
  await page.getByRole("button",{name:"Append",exact:true}).click()
  await page.waitForFunction(()=>{const el=document.querySelector('[data-slot="message-scroller-viewport"]');return el.scrollHeight-el.clientHeight-el.scrollTop<2})
  await page.getByRole("button",{name:"Stream",exact:true}).click()
  await page.waitForFunction(()=>{const el=document.querySelector('[data-slot="message-scroller-viewport"]');return el.scrollHeight-el.clientHeight-el.scrollTop<2})
  await page.getByRole("region",{name:"Transcript"}).evaluate(el=>{el.scrollTop=240;el.dispatchEvent(new Event("scroll"))})
  const before=await metrics(page)
  await page.getByRole("button",{name:"Stream",exact:true}).click()
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  assert.equal((await metrics(page)).top,before.top)
  await page.getByRole("button",{name:"Append",exact:true}).click()
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  assert.equal((await metrics(page)).top,before.top)
  const anchor=await page.locator('[data-message-id="m5"]').boundingBox()
  await page.getByRole("button",{name:"Prepend",exact:true}).click()
  await page.waitForFunction(()=>document.querySelector('[data-slot="message-scroller-viewport"]').scrollTop>240)
  const after=await page.locator('[data-message-id="m5"]').boundingBox()
  assert.ok(Math.abs(after.y-anchor.y)<2)
  await page.emulateMedia({ reducedMotion: "no-preference" })
  const positions = await page.getByRole("button", { name: "Latest", exact: true }).evaluate(button => {
    const viewport = document.querySelector('[data-slot="message-scroller-viewport"]')
    const samples = [viewport.scrollTop]
    const start = performance.now()
    button.click()
    // Let a new message arrive before the jump reaches the bottom.
    setTimeout(() => document.querySelector("body button").click(), 100)
    return new Promise(resolve => {
      const sample = () => {
        samples.push(viewport.scrollTop)
        if (performance.now() - start < 440) requestAnimationFrame(sample)
        else resolve(samples)
      }
      requestAnimationFrame(sample)
    })
  })
  assert.ok(new Set(positions).size > 4, "smooth jump visits intermediate positions")
  assert.ok((await metrics(page)).gap<2)
  await page.getByRole("button",{name:"Go to fifth"}).click()
  await page.waitForFunction(() => {
    const viewport = document.querySelector('[data-slot="message-scroller-viewport"]')
    const target = document.querySelector('[data-message-id="m5"]')
    return Math.abs(target.getBoundingClientRect().top - viewport.getBoundingClientRect().top - viewport.clientTop) < 2
  })
  assert.ok((await metrics(page)).gap>100)

  const beforeJump = (await metrics(page)).top
  await page.getByRole("button", { name: "Latest", exact: true }).click()
  await page.waitForFunction(top => document.querySelector('[data-slot="message-scroller-viewport"]').scrollTop > top + 20, beforeJump)
  const interrupted = await page.getByRole("region", { name: "Transcript" }).evaluate(viewport => {
    viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: -10 }))
    return viewport.scrollTop
  })
  await page.getByRole("button", { name: "Append", exact: true }).click()
  await page.waitForTimeout(380)
  assert.equal((await metrics(page)).top, interrupted, "reader input interrupts the jump and preserves position")

  await page.emulateMedia({ reducedMotion: "reduce" })
  const reducedGap = await page.getByRole("button", { name: "Latest", exact: true }).evaluate(button => {
    const viewport = document.querySelector('[data-slot="message-scroller-viewport"]')
    button.click()
    return viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop
  })
  assert.ok(reducedGap < 2, "reduced motion reaches the bottom immediately")
  await page.getByRole("button",{name:"Unmount"}).click()
  await page.getByRole("button",{name:"Append",exact:true}).click()
 })
})
test("never starts at history and teardown disconnects observers and listeners",async()=>{
 await withFixture(`import {MessageScroller,MessageScrollerViewport,MessageScrollerContent} from "@/registry/gooseui/ui/message-scroller";
 const counts=window.counts={resize:0,mutation:0,scroll:0}; for(const key of ["ResizeObserver","MutationObserver"]){const Original=window[key];window[key]=class extends Original{observe(target,...args){if(!this.counted&&target.closest?.('[data-slot="message-scroller"]')){this.counted=true;counts[key==="ResizeObserver"?"resize":"mutation"]++}return super.observe(target,...args)}disconnect(){if(this.counted){counts[key==="ResizeObserver"?"resize":"mutation"]--;this.counted=false}super.disconnect()}}} const add=HTMLElement.prototype.addEventListener,remove=HTMLElement.prototype.removeEventListener; HTMLElement.prototype.addEventListener=function(type,...args){if(type==="scroll"&&this.dataset.slot==="message-scroller-viewport")counts.scroll++;return add.call(this,type,...args)};HTMLElement.prototype.removeEventListener=function(type,...args){if(type==="scroll"&&this.dataset.slot==="message-scroller-viewport")counts.scroll--;return remove.call(this,type,...args)};
 function Fixture(){const [show,setShow]=React.useState(true);return <><button onClick={()=>setShow(false)}>Remove</button>{show&&<MessageScroller initialFollow="never"><MessageScrollerViewport aria-label="History" style={{height:"6rem"}}><MessageScrollerContent><div style={{height:"40rem"}}>History</div></MessageScrollerContent></MessageScrollerViewport></MessageScroller>}</>}`, async page=>{
 assert.equal(await page.getByRole("region",{name:"History"}).evaluate(el=>el.scrollTop),0)
 assert.ok((await page.evaluate(()=>window.counts)).resize>0)
 await page.getByRole("button",{name:"Remove"}).click()
 assert.deepEqual(await page.evaluate(()=>window.counts),{resize:0,mutation:0,scroll:0})
 })
})
