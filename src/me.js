import { useEffect, useState } from 'react';
import { api } from './api';

let cache = null;
/** The signed-in admin ({ id, name, email, role }). */
export function useMe() {
  const [me, setMe] = useState(cache);
  useEffect(() => {
    if (!cache) api('/auth/me').then((d) => { cache = d.admin; setMe(cache); }).catch(() => {});
  }, []);
  return me;
}
export const clearMe = () => { cache = null; };
