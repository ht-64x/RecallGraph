export type NavPage = "companion" | "practice" | "review" | "memory-map" | "library";

export type ResourceKind = "textbook" | "question_bank";

export type ExplainFormat = "text" | "animation" | "image";

export interface UploadedResource {
  id: string;
  name: string;
  ext: string;
  sizeLabel: string;
  kind: ResourceKind;
  addedAt: string;
}

export interface WireframeMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  format: ExplainFormat;
  attachedResourceName?: string;
}
