import assert from "node:assert/strict"
import test from "node:test"
import {withFixture} from "./browser-fixture.mjs"
const source=`import {Questionnaire} from "@/registry/gooseui/ui/questionnaire";
function Fixture(){const [submitted,setSubmitted]=React.useState(null);const attempts=React.useRef(0);return <><Questionnaire items={[{name:"tool",prompt:"Choose a tool",required:true,choices:[{value:"pen",label:"Pen"},{value:"brush",label:"Brush"}]},{name:"colors",prompt:"Choose colors",multiple:true,choices:[{value:"red",label:"Red"},{value:"blue",label:"Blue"}]},{name:"notes",prompt:"Add notes",required:true,freeform:true}]} onSubmit={async answers=>{await new Promise(r=>setTimeout(r,150));if(attempts.current++===0)throw new Error("Try again");setSubmitted(answers)}}/><output>{submitted?JSON.stringify(submitted):"Waiting"}</output></>}`
test("required validation, optional skip, back preservation, multiple answers and async recovery",async()=>{
 await withFixture(source,async page=>{
 assert.equal(await page.getByRole("progressbar",{name:"Question",exact:true}).getAttribute("aria-valuenow"),"1")
 assert.equal(await page.getByRole("progressbar",{name:"Question",exact:true}).getAttribute("aria-valuemax"),"3")
 await page.getByRole("button",{name:"Next",exact:true}).click()
 assert.equal(await page.getByRole("alert").innerText(),"Please answer this question.")
 assert.equal(await page.getByRole("radio",{name:"Pen",exact:true}).evaluate(el=>el===document.activeElement),true)
 await page.getByRole("radio",{name:"Pen",exact:true}).check()
 await page.getByRole("button",{name:"Next",exact:true}).click()
 assert.equal(await page.getByRole("heading",{name:"Choose colors"}).evaluate(el=>el===document.activeElement),true)
 await page.getByText("Red",{exact:true}).click()
 await page.getByRole("checkbox",{name:"Blue",exact:true}).focus();await page.keyboard.press("Space")
 await page.getByRole("button",{name:"Back",exact:true}).click()
 assert.equal(await page.getByRole("radio",{name:"Pen",exact:true}).isChecked(),true)
 await page.getByRole("button",{name:"Next",exact:true}).click()
 assert.equal(await page.getByRole("checkbox",{name:"Blue",exact:true}).isChecked(),true)
 await page.getByRole("button",{name:"Skip",exact:true}).click()
 await page.getByRole("button",{name:"Submit",exact:true}).click()
 assert.equal(await page.getByRole("textbox").evaluate(el=>el===document.activeElement),true)
 await page.getByRole("textbox").pressSequentially("Keep my answer")
 assert.equal(await page.getByRole("textbox").evaluate(el=>el===document.activeElement),true)
 await page.getByRole("button",{name:"Submit",exact:true}).click()
 assert.equal(await page.getByRole("button",{name:"Submitting…"}).isDisabled(),true)
 await page.getByRole("alert").filter({hasText:"Try again"}).waitFor()
 assert.equal(await page.getByRole("textbox").inputValue(),"Keep my answer")
 await page.getByRole("button",{name:"Submit",exact:true}).click()
 await page.waitForFunction(()=>document.querySelector("output").textContent.includes("Keep my answer"))
 const answers=JSON.parse(await page.locator("output").innerText())
 assert.equal(answers.tool.choices[0],"pen");assert.equal(answers.notes.text,"Keep my answer");assert.equal(answers.colors,undefined)
 })
})
test("final validation checks earlier controlled answers and focuses first invalid question",async()=>{
 await withFixture(`import {Questionnaire} from "@/registry/gooseui/ui/questionnaire";function Fixture(){const [answers,setAnswers]=React.useState({});return <><button onClick={()=>setAnswers({})}>Clear externally</button><Questionnaire items={[{name:"one",prompt:"First",required:true,freeform:true},{name:"two",prompt:"Second",freeform:true}]} answers={answers} onAnswersChange={setAnswers} onSubmit={()=>{throw new Error("Should not submit")}}/></>}`,async page=>{
 await page.getByRole("textbox").fill("yes");await page.getByRole("button",{name:"Next",exact:true}).click();await page.getByRole("button",{name:"Clear externally"}).click();await page.getByRole("button",{name:"Submit",exact:true}).click();assert.equal(await page.getByRole("heading",{name:/First/}).isVisible(),true);assert.equal(await page.getByRole("textbox").evaluate(el=>el===document.activeElement),true)
 })
})

test("submission normalizes schema, trims freeform and filters unknown and empty answers",async()=>{
 await withFixture(`import {Questionnaire} from "@/registry/gooseui/ui/questionnaire";
 function Fixture(){const [result,setResult]=React.useState(null);return <><Questionnaire items={[{name:"pick",prompt:"Pick",required:true,choices:[{value:"one",label:"One"},{value:"two",label:"Two"}]},{name:"detail",prompt:"Detail",freeform:true},{name:"optional",prompt:"Optional",freeform:true}]} defaultAnswers={{pick:{choices:["unknown","one","two"],text:"ignored"},detail:{choices:["unknown"],text:"  Written answer  "},optional:{choices:[],text:"  "},removed:{choices:["stale"],text:"stale"}}} onSubmit={setResult}/><output>{JSON.stringify(result)}</output></>}`,async page=>{
 assert.equal(await page.getByRole("radio",{name:"One",exact:true}).isChecked(),true)
 await page.getByRole("button",{name:"Next",exact:true}).click();await page.getByRole("button",{name:"Next",exact:true}).click();await page.getByRole("button",{name:"Submit",exact:true}).click();
 assert.deepEqual(JSON.parse(await page.locator("output").innerText()),{pick:{choices:["one"],text:""},detail:{choices:[],text:"Written answer"}})
 },{width:375})
})
