import { ListObjectsV2Command } from '@aws-sdk/client-s3'
import { getClient } from './client.js'

export async function listObjects(prefix) {
  const { s3, bucket } = getClient()
  const objects = []
  let continuationToken

  do {
    const res = await s3.send(new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: prefix,
      ContinuationToken: continuationToken,
    }))
    for (const item of (res.Contents ?? [])) {
      objects.push({ key: item.Key, size: item.Size, lastModified: item.LastModified, etag: item.ETag })
    }
    continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined
  } while (continuationToken)

  return objects
}
