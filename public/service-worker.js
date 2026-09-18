self.addEventListener('install', (event) => {
    console.log('Service Worker instalado');
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    console.log('Servicio Worker activo');

    event.waitUntil(
        self.clients.claim()
    );
});

self.addEventListener('notificationclick', (event) => {

    event.notification.close();

    event.waitUntil(
        clients.matchAll({
            type: 'window',
            includeUncontrolled: true
        }).then((clientList) => {

            for (const client of clientList) {

                if ('focus' in client) {
                    return client.focus();
                }
            }

            if  (clients.openWindow) {
                return clients.openWindow('/');
            }
        })
    );
});