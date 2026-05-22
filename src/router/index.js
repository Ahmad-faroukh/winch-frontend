import AppLayout from '@/layout/AppLayout.vue';
import {createRouter, createWebHistory} from 'vue-router';

const router = createRouter({
    history: createWebHistory(),
    routes: [
        // {
        //     path: '/',
        //     component: AppLayout,
        //     children: [
        //         {
        //             path: '/test',
        //             name: 'test',
        //             component: () => import('../views/pages/test.vue')
        //         },
        //     ]
        // },
        {
            path: '/login',
            name: 'login',
            component: () => import('../views/pages/Login.vue')
        },
    ]
});

//check if item exists in local storage and has a valid value (not null or empty)
const isValid = (key) => !!localStorage.getItem(key)?.trim();

router.beforeEach((to, from, next) => {
    if (!isValid('user') || !isValid('token')) {
        if (to.path !== '/login') {
            next('/login'); // Redirect only if NOT already on login page
        } else {
            next(); // Allow access to login page
        }
    } else {
        next(); // Allow navigation if authenticated
    }
});


export default router;
