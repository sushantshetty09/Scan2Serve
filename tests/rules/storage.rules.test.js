import { afterAll, beforeAll, beforeEach, describe, test } from 'vitest'
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import { deleteObject, getBytes, ref, uploadBytes } from 'firebase/storage'
import { createEnv, seed } from './setup'

let env
const storageAs = (uid) => (uid ? env.authenticatedContext(uid).storage() : env.unauthenticatedContext().storage())
const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])

beforeAll(async () => { env = await createEnv() })
afterAll(async () => { await env.cleanup() })
beforeEach(async () => {
  await env.clearStorage()
  await env.clearFirestore()
  await seed(env)
})

const upload = (uid, path, data = png, contentType = 'image/png') =>
  uploadBytes(ref(storageAs(uid), path), data, { contentType })

describe('storage rules', () => {
  test('owner can upload images to their own photos and menu folders', async () => {
    await assertSucceeds(upload('hotelA', 'hotels/hotelA/photos/a.png'))
    await assertSucceeds(upload('hotelA', 'hotels/hotelA/menu/b.png'))
  })

  test('rejects other folders, other hotels, anonymous users and non-images', async () => {
    await assertFails(upload('hotelA', 'hotels/hotelA/private/a.png'))
    await assertFails(upload('hotelC', 'hotels/hotelA/photos/a.png'))
    await assertFails(upload(null, 'hotels/hotelA/photos/a.png'))
    await assertFails(upload('hotelA', 'hotels/hotelA/photos/a.html', new TextEncoder().encode('<script>'), 'text/html'))
    await assertFails(upload('hotelA', 'anything/else.png'))
  })

  test('rejects files of 5 MB or more', async () => {
    await assertFails(upload('hotelA', 'hotels/hotelA/photos/big.png', new Uint8Array(5 * 1024 * 1024)))
  })

  test('anyone can view photos; only owner or admin can delete', async () => {
    await upload('hotelA', 'hotels/hotelA/photos/a.png')
    await assertSucceeds(getBytes(ref(storageAs(null), 'hotels/hotelA/photos/a.png')))
    await assertFails(deleteObject(ref(storageAs('hotelC'), 'hotels/hotelA/photos/a.png')))
    await assertSucceeds(deleteObject(ref(storageAs('admin1'), 'hotels/hotelA/photos/a.png')))
  })
})
