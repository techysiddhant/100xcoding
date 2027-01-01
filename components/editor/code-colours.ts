import { tags, type Tag } from "@lezer/highlight";

/** Code colours, shared by the editor and the read-only code on the result page. */
export const CODE_COLOURS: { tag: Tag | Tag[]; color: string; fontStyle?: "italic" }[] = [
  { tag: [tags.keyword, tags.moduleKeyword, tags.controlKeyword, tags.operatorKeyword], color: "#cfa0f5" },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.className], color: "#8fb4ff" },
  { tag: [tags.string, tags.special(tags.string), tags.regexp, tags.attributeValue], color: "#a9dba6" },
  { tag: [tags.number, tags.bool, tags.null, tags.atom, tags.unit, tags.color], color: "#f7a072" },
  { tag: [tags.tagName, tags.angleBracket], color: "#8cd9ff" },
  { tag: [tags.comment], color: "#8f8d9a", fontStyle: "italic" },
  { tag: tags.invalid, color: "#ff8a8a" },
];
