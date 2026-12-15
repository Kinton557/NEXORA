import {describe,it,expect,beforeAll} from "vitest";
import {clean,search,money} from "../lib/data";import {DIVS,KEYS} from "../lib/divisions";import {sign,verify,configured} from "../lib/payments";import {L,badge} from "../lib/status";
describe("search input cleaning",()=>{it("strips PostgREST filter characters",()=>{expect(clean("a,b(c)%d*e")).not.toMatch(/[,()%*]/)});it("limits length",()=>{expect(clean("x".repeat(500)).length).toBeLessThanOrEqual(60)})});
describe("universal search (demo mode)",()=>{
it("finds results across several divisions",async()=>{const r=await search({q:"graphic"});expect(r.demo).toBe(true);expect(new Set(r.items.map(i=>i.division)).size).toBeGreaterThanOrEqual(3)});
it("filters by division",async()=>{const r=await search({q:"",division:"property"});expect(r.items.length).toBeGreaterThan(0);expect(r.items.every(i=>i.division==="property")).toBe(true)});
it("filters by max price",async()=>{const r=await search({maxPrice:50});expect(r.items.every(i=>(i.price??0)<=50)).toBe(true)});
it("filters by location",async()=>{const r=await search({location:"bulawayo"});expect(r.items.length).toBeGreaterThan(0)});
it("returns nothing for nonsense",async()=>{expect((await search({q:"zzzzqqq"})).items).toHaveLength(0)})});
describe("division config",()=>{it("has six divisions with roles and categories",()=>{expect(KEYS).toHaveLength(6);for(const k of KEYS){expect(DIVS[k].role.length).toBeGreaterThan(0);expect(DIVS[k].categories.length).toBeGreaterThan(0)}})});
describe("payment signing",()=>{
beforeAll(()=>{process.env.PAYNOW_INTEGRATION_KEY="test-key"});
it("signs deterministically",()=>{expect(sign(["a","b"])).toBe(sign(["a","b"]));expect(sign(["a","b"])).not.toBe(sign(["a","c"]))});
it("accepts a valid signature",()=>{const h=sign(["x","y"]);expect(verify([["a","x"],["b","y"],["hash",h]])).toBe(true)});
it("rejects tampered values",()=>{const h=sign(["x","y"]);expect(verify([["a","x"],["b","TAMPERED"],["hash",h]])).toBe(false)});
it("rejects a missing hash",()=>{expect(verify([["a","x"]])).toBe(false)});
it("is not configured without credentials",()=>{delete process.env.PAYNOW_INTEGRATION_ID;expect(configured()).toBe(false)})});
describe("formatting",()=>{it("formats prices",()=>{expect(money(0)).toBe("Free");expect(money(null)).toBe("—");expect(money(1500)).toBe("$1,500")});it("labels statuses",()=>{expect(L.pending).toBe("Pending");expect(badge("rejected")).toContain("red")})});
import {parseVideo} from "../lib/video";
describe("video links",()=>{
it("embeds youtube safely",()=>{expect(parseVideo("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toEqual({kind:"iframe",src:"https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"});expect(parseVideo("https://youtu.be/dQw4w9WgXcQ")?.kind).toBe("iframe")});
it("embeds vimeo",()=>{expect(parseVideo("https://vimeo.com/12345")?.kind).toBe("iframe")});
it("plays direct mp4",()=>{expect(parseVideo("https://example.com/a.mp4")?.kind).toBe("file")});
it("rejects http, javascript and junk",()=>{expect(parseVideo("http://youtube.com/watch?v=dQw4w9WgXcQ")).toBeNull();expect(parseVideo("javascript:alert(1)")).toBeNull();expect(parseVideo("nonsense")).toBeNull();expect(parseVideo(null)).toBeNull()});
it("never iframes unknown hosts",()=>{expect(parseVideo("https://evil.com/page")?.kind).toBe("link")})});
import {amount} from "../lib/payments";
describe("fee parsing",()=>{it("accepts positive numbers only",()=>{expect(amount("5")).toBe(5);expect(amount("2.50")).toBe(2.5);expect(amount("0")).toBeNull();expect(amount("-3")).toBeNull();expect(amount("abc")).toBeNull();expect(amount("")).toBeNull();expect(amount(null)).toBeNull()})});

describe("division filters",()=>{it("filters by detail",async()=>{const r=await search({division:"property",detail:{k:"mode",v:"Rent"}});expect(r.items.length).toBeGreaterThan(0);expect(r.items.every(i=>i.details.mode==="Rent")).toBe(true)});it("filters by category",async()=>{const r=await search({categories:["Design"]});expect(r.items.length).toBeGreaterThan(1);expect(r.items.every(i=>i.category==="Design")).toBe(true)})});
