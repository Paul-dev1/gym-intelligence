/// <reference types="vite/client" />
import { createClient, type Session, type User } from '@supabase/supabase-js';
import type { LocalSharing, SocialPR } from './records';

const rawURL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
function validEndpoint(raw: string | undefined) {
  if (!raw) return false;
  try {
    const url = new URL(raw);
    return !url.username && !url.password && (url.protocol==='https:' ||
      (url.protocol==='http:' && ['localhost','127.0.0.1'].includes(url.hostname)));
  } catch { return false; }
}
export const social = rawURL && validEndpoint(rawURL) && key ? createClient(rawURL,key) : null;

const recoveryStorage = 'gym-social-password-recovery:'+rawURL;
let recoveryUser: string | null = null;
social?.auth.onAuthStateChange((event,session)=>{
  if(event==='PASSWORD_RECOVERY' && session) recoveryUser=session.user.id;
  if(event==='SIGNED_OUT') recoveryUser=null;
  try {
    if(event==='PASSWORD_RECOVERY' && session) sessionStorage.setItem(recoveryStorage,session.user.id);
    if(event==='SIGNED_OUT') sessionStorage.removeItem(recoveryStorage);
  } catch { /* Browser storage can be disabled. */ }
});
export function passwordRecovery(userId: string) {
  if(recoveryUser===userId) return true;
  try { return sessionStorage.getItem(recoveryStorage)===userId; } catch { return false; }
}
export function clearPasswordRecovery() {
  recoveryUser=null;
  try { sessionStorage.removeItem(recoveryStorage); } catch { /* No stored marker. */ }
}

type Listener = (session: Session | null) => void;
export function observeSession(callback: Listener) {
  const subscription = social?.auth.onAuthStateChange((_event, session)=>callback(session)).data.subscription;
  return () => subscription?.unsubscribe();
}

type Avatar = string | null;
export type Person = { id: string; username: string; avatar?: Avatar };
export type Contact = Person & { status: 'friend' | 'incoming' | 'outgoing' };
export type ServerSharing = { key: string; label: string; device: string };
export type SocialState = { profile: Person | null; connections: Contact[]; blocks: Person[]; sharing: ServerSharing[] };
export const emptyState: SocialState = {profile:null,connections:[],blocks:[],sharing:[]};

export async function rpc<T>(name: string,args?: Record<string,unknown>): Promise<T> {
  if (!social) throw Error('Freundeserver nicht eingerichtet.');
  const result = await social.rpc(name,args);
  if (result.error) {
    if (result.error.code==='23505') throw Error('Dieser Benutzername ist bereits vergeben.');
    if (result.error.code==='42501') throw Error('Bitte melde dich erneut an.');
    if (result.error.message==='profile unavailable') throw Error('Dieses Profil ist nicht mehr verfügbar.');
    throw Error('Die Aktion konnte am Freundeserver nicht abgeschlossen werden.');
  }
  return result.data as T;
}

export async function getFriendRecords() {
  if (!social) return [];
  const all: SocialPR[] = [];
  for (let offset=0;;offset+=500) {
    const { data,error } = await social.rpc('gym_friend_records').range(offset,offset+499);
    if (error) throw Error('Bestleistungen konnten nicht geladen werden.');
    const page = data as SocialPR[];
    all.push(...page);
    if (page.length<500) return all;
  }
}

function storageKey(user: User) { return 'gym-social-v1:'+rawURL+':'+user.id; }
export type DeviceState = { device: string; shares: LocalSharing[] };
export function readDevice(user: User): DeviceState {
  const key = storageKey(user);
  const raw = localStorage.getItem(key);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as DeviceState;
      if (typeof parsed.device==='string' && Array.isArray(parsed.shares)) return parsed;
    } catch { /* regenerate malformed local metadata */ }
  }
  const created = {device:crypto.randomUUID(),shares:[]};
  localStorage.setItem(key,JSON.stringify(created));
  return created;
}
export function writeDevice(user: User,state: DeviceState) {
  localStorage.setItem(storageKey(user),JSON.stringify(state));
  window.dispatchEvent(new Event('gym-social-configuration'));
}

export async function avatarFromFile(file: File) {
  if (file.size>8000000 || !/^image\/(jpeg|png|webp)$/.test(file.type)) throw Error('Bitte wähle ein JPG-, PNG- oder WebP-Bild unter 8 MB.');
  const image = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width=128; canvas.height=128;
  const side=Math.min(image.width,image.height);
  const context=canvas.getContext('2d');
  if (!context) { image.close(); throw Error('Bild konnte nicht geöffnet werden.'); }
  context.drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,128,128);
  image.close();
  const result=canvas.toDataURL('image/jpeg',.76);
  if (result.length>48000) throw Error('Das Profilbild konnte nicht verkleinert werden.');
  return result;
}
