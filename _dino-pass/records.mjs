import {get,put} from '@vercel/blob';

// Keep the store private. Bypass the read cache for revocations.
export const records = {
  async read(path) {
    const file = await get('dino-v1/' + path, {access:'private',useCache:false});
    if (!file) return null;
    if (file.statusCode !== 200) throw Error('Could not read pass');
    return new Response(file.stream).text();
  },
  async write(path, value) {
    await put('dino-v1/' + path,value,{
      access:'private',addRandomSuffix:false,allowOverwrite:true,contentType:'text/plain'
    });
  }
};
