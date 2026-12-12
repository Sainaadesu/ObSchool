import { afterEach, expect, test, vi } from 'vitest';
import { loadSession, revokeSession, saveColor } from '../src/api';

const envelope = (data: unknown) => new Response(JSON.stringify({success:true,data,error:null}));
afterEach(() => vi.unstubAllGlobals());

test('authenticated reads bind the user and omit browser credentials', async () => {
  const fetcher=vi.fn().mockResolvedValueOnce(envelope({id:'a/b',label:'Туяа'}))
    .mockResolvedValueOnce(envelope({owner_id:'a/b',color:'blue'}));
  vi.stubGlobal('fetch',fetcher);
  expect(await loadSession('runtime-test-credential')).toEqual({user:{id:'a/b',label:'Туяа'},preference:{owner_id:'a/b',color:'blue'}});
  expect(fetcher.mock.calls.map(call=>call[0])).toEqual(['/api/me','/api/preferences/a%2Fb']);
  for(const [path,options] of fetcher.mock.calls) {
    expect(path).not.toContain('runtime-test-credential');
    expect(options.credentials).toBe('omit');
    expect(options.headers.Authorization).toBe('Bearer runtime-test-credential');
  }
});

test.each([null, [], {success:false,data:{id:'a',label:'Туяа'},error:null}, {success:true,data:{id:'a',label:'Туяа'},error:{code:'bad'}}, {success:true,data:{id:1,label:'Туяа'},error:null}, {success:true,data:{id:'a',label:''},error:null}])('rejects malformed identity/envelope %j',async body=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify(body))));
  await expect(loadSession('credential')).rejects.toThrow();
});

test.each([null,{owner_id:'other',color:'blue'},{owner_id:'a',color:'purple'},{owner_id:'a',color:['blue']},{owner_id:7,color:'blue'}])('rejects invalid or mismatched preference %j',async preference=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce(envelope({id:'a',label:'Туяа'})).mockResolvedValueOnce(envelope(preference)));
  await expect(loadSession('credential')).rejects.toThrow('Буруу тохиргоо');
});

test.each([401,404,503])('rejects HTTP%d without rendering backend internals',async status=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('private diagnostic',{status})));
  await expect(loadSession('credential')).rejects.toThrow();
  await expect(loadSession('credential')).rejects.not.toThrow('private diagnostic');
});

test.each(['amber','blue','green'])('saves only the color field: %s',async color=>{
  const fetcher=vi.fn().mockResolvedValue(envelope({owner_id:'a',color}));
  vi.stubGlobal('fetch',fetcher);
  expect(await saveColor('credential','a',color)).toEqual({owner_id:'a',color});
  expect(fetcher.mock.calls[0][0]).toBe('/api/preferences/me');
  expect(fetcher.mock.calls[0][1]).toMatchObject({method:'PUT',credentials:'omit',body:JSON.stringify({color})});
});

test('logout requires the server204 contract',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce(new Response(null,{status:204})).mockResolvedValueOnce(envelope({}));
  vi.stubGlobal('fetch',fetcher);
  await expect(revokeSession('credential')).resolves.toBeUndefined();
  expect(fetcher.mock.calls[0][0]).toBe('/api/session');
  expect(fetcher.mock.calls[0][1].method).toBe('DELETE');
  await expect(revokeSession('credential')).rejects.toThrow();
});
