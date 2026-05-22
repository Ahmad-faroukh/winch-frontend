import AppLayout from '@/layout/AppLayout.vue';
import {createRouter, createWebHistory} from 'vue-router';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/cp',
            component: AppLayout,
            children: [
                {
                    path: '/orders',
                    name: 'orders',
                    component: () => import('../views/pages/Orders.vue')
                }
            ]
        },
        {
            path: '/login',
            name: 'login',
            component: () => import('../views/pages/Login.vue')
        },
        {
            path: '/',
            name: 'addOrder',
            component: () => import('../views/pages/AddOrder.vue')
        }
    ]
});

//check if item exists in local storage and has a valid value (not null or empty)
// const isValid = (key) => !!localStorage.getItem(key)?.trim();
//
// router.beforeEach((to, from, next) => {
//     if (!isValid('user') || !isValid('token')) {
//         if (to.path !== '/login') {
//             next('/login'); // Redirect only if NOT already on login page
//         } else {
//             next(); // Allow access to login page
//         }
//     } else {
//         next(); // Allow navigation if authenticated
//     }
// });


export default router;
