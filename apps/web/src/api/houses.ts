import {
  adminApproveComment as sdkApproveComment,
  adminCreateHouse as sdkCreateHouse,
  adminDeleteHousePhoto as sdkDeleteHousePhoto,
  adminListPendingComments as sdkListPendingComments,
  adminRejectComment as sdkRejectComment,
  adminUpdateHouse as sdkUpdateHouse,
  createComment as sdkCreateComment,
  getHouse as sdkGetHouse,
  listHouses as sdkListHouses,
} from "./generated/sdk.gen";
import type { CommentWrite, HouseWrite, PhotoRead } from "./generated/types.gen";
import { unwrap } from "./unwrap";

export const fetchHouses = () => unwrap(sdkListHouses({ throwOnError: true }));

export const fetchHouse = (houseId: number) =>
  unwrap(sdkGetHouse({ path: { house_id: houseId }, throwOnError: true }));

export const postComment = (houseId: number, input: CommentWrite) =>
  unwrap(sdkCreateComment({ path: { house_id: houseId }, body: input, throwOnError: true }));

const adminHeaders = (token: string) => ({ "X-Admin-Token": token });

export const adminCreateHouse = (token: string, input: HouseWrite) =>
  unwrap(sdkCreateHouse({ body: input, headers: adminHeaders(token), throwOnError: true }));

export const adminUpdateHouse = (token: string, houseId: number, input: HouseWrite) =>
  unwrap(
    sdkUpdateHouse({
      path: { house_id: houseId },
      body: input,
      headers: adminHeaders(token),
      throwOnError: true,
    })
  );

export const adminListPendingComments = (token: string) =>
  unwrap(sdkListPendingComments({ headers: adminHeaders(token), throwOnError: true }));

export const adminApproveComment = (token: string, commentId: number) =>
  unwrap(
    sdkApproveComment({
      path: { comment_id: commentId },
      headers: adminHeaders(token),
      throwOnError: true,
    })
  );

export const adminRejectComment = (token: string, commentId: number) =>
  unwrap(
    sdkRejectComment({
      path: { comment_id: commentId },
      headers: adminHeaders(token),
      throwOnError: true,
    })
  );

export const adminDeleteHousePhoto = (token: string, photoId: number) =>
  unwrap(
    sdkDeleteHousePhoto({
      path: { photo_id: photoId },
      headers: adminHeaders(token),
      throwOnError: true,
    })
  );

export const adminUploadHousePhoto = async (
  token: string,
  houseId: number,
  caption: string,
  file: File
): Promise<PhotoRead> => {
  const form = new FormData();
  form.append("caption", caption);
  form.append("photo", file);
  const response = await fetch(`/api/admin/houses/${houseId}/photos`, {
    method: "POST",
    headers: { "X-Admin-Token": token },
    body: form,
  });
  if (!response.ok) {
    throw new Error(`Échec de l'envoi de la photo (${response.status})`);
  }
  return (await response.json()) as PhotoRead;
};
