import { defineEndpoint, path } from "../endpoint.ts";
import type { Paths } from "./types.generated.ts";

type PublicFiles = Paths["/api/1/files/public"];
type OverlayFiles = Paths["/api/1/files/overlays"];
type EntityFiles = Paths["/api/1/files/entity/{id}"];

export type GetPublicFilesParams = PublicFiles["params"];
export type GetOverlayFilesParams = OverlayFiles["params"];
export type GetEntityFilesParams = EntityFiles["params"];
export type GetFileImageParams = Paths["/api/1/files/{id}/display"]["params"];
export type GetFileThumbnailParams = Paths["/api/1/files/{id}/thumbnail"]["params"];

/** Files which have a license and are marked as public. */
export const getPublicFiles = /* @__PURE__ */ defineEndpoint<
	GetPublicFilesParams,
	PublicFiles["response"]
>(({ limit, page }) => {
	return {
		method: "GET",
		path: "/api/1/files/public",
		searchParams: { limit, page },
		responseType: "json",
	};
});

/** Files which are used as map overlays. */
export const getOverlayFiles = /* @__PURE__ */ defineEndpoint<
	GetOverlayFilesParams,
	OverlayFiles["response"]
>(({ limit, page }) => {
	return {
		method: "GET",
		path: "/api/1/files/overlays",
		searchParams: { limit, page },
		responseType: "json",
	};
});

/** Files of an entity. Responds with an empty list when the entity does not exist. */
export const getEntityFiles = /* @__PURE__ */ defineEndpoint<
	GetEntityFilesParams,
	EntityFiles["response"]
>(({ id, limit, page }) => {
	return {
		method: "GET",
		path: path`/api/1/files/entity/${id}`,
		searchParams: { limit, page },
		responseType: "json",
	};
});

/** To use the image in `<img>`, get its url with `resolveUrl(config, getFileImage.request({ id }))`. */
export const getFileImage = /* @__PURE__ */ defineEndpoint<GetFileImageParams, Blob>(
	({ download, id }) => {
		return {
			method: "GET",
			path: path`/api/1/files/${id}/display`,
			searchParams: { download },
			responseType: "blob",
		};
	},
);

export const getFileThumbnail = /* @__PURE__ */ defineEndpoint<GetFileThumbnailParams, Blob>(
	({ download, id }) => {
		return {
			method: "GET",
			path: path`/api/1/files/${id}/thumbnail`,
			searchParams: { download },
			responseType: "blob",
		};
	},
);
