import "server-only";
import { BlobServiceClient, ContainerClient } from "@azure/storage-blob";

export const CONTAINER_NAME = "results";
export const LEGACY_FORMS_BLOB = "matchData.json";
/** Single blob holding all matches; replaces the one-blob-per-match layout. */
export const MATCHES_BLOB = "matches.json";

export function getResultsContainer(): ContainerClient {
  const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
  if (!connectionString) {
    throw new Error("AZURE_STORAGE_CONNECTION_STRING is not set");
  }
  return BlobServiceClient.fromConnectionString(
    connectionString
  ).getContainerClient(CONTAINER_NAME);
}
