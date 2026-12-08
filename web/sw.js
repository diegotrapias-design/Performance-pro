/* Build version is replaced on every Vercel deployment to force iOS PWA update checks. */
const APP_BUILD_VERSION = '__APP_BUILD_VERSION__';
const PP_TRACKING_URL = 'https://rggowyvwhcnhqesgashu.supabase.co/functions/v1/push-notifications';
const PP_TRACKING_KEY = 'sb_publishable_3zTcV-KP53Zhi6ev7bLOcA_XgNcJUxZ';
async function reportProgressEvent(action, token){
  if(!token)return;
  try{await fetch(PP_TRACKING_URL,{method:'POST',headers:{'Content-Type':'application/json','apikey':PP_TRACKING_KEY},body:JSON.stringify({action,trackingToken:token})});}catch(_){}
}
self.addEventListener('install', event => {
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener('message', event => {
  if(event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
self.addEventListener('push', event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) {}
  event.waitUntil((async()=>{
    if(data.trackingToken) await reportProgressEvent('weekly_progress_received',data.trackingToken);
    return self.registration.showNotification(data.title || 'Performance Pro', {
    body: data.body || 'Um atleta finalizou um treino.',
    icon: '/icon.svg', badge: '/icon.svg',
    data: { url: data.url || '/', trackingToken: data.trackingToken || null },
    tag: data.id || 'performance-pro-workout-finished', renotify: true
    });
  })());
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const trackingToken=event.notification.data?.trackingToken;
  if(trackingToken) event.waitUntil(reportProgressEvent('weekly_progress_opened',trackingToken));
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil((async()=>{
    const windows=await clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of windows){
      if(new URL(client.url).origin===self.location.origin){
        if('navigate' in client) await client.navigate(target);
        return client.focus();
      }
    }
    return clients.openWindow(target);
  })());
});