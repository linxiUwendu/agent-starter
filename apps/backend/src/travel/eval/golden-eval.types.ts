export type GoldenTravelCase = {
  id: string;
  message: string;
  city: string;
  expectCity: string;
  mustIncludeTools: string[];
  minPois?: number;
  minPhotoSpots?: number;
  expectItinerary?: boolean;
  expectRag?: boolean;
};

export type GoldenCaseResult = {
  id: string;
  ok: boolean;
  errors: string[];
  city: string;
  tools: string[];
  pois: number;
  rag: number;
  finishReason?: string;
};
