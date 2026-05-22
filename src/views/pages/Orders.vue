<template>
    <div class="card">
        <DataTable ref="dt" :value="orders" dataKey="id" :lazy="true" :loading="loading" responsiveLayout="scroll">
            <template #header>
                <div class="card flex gap-3 flex-wrap">
                    <!-- Driver Select -->
                    <div class="flex-1 min-w-[22%]">
                        <Select v-model="selectedDriver" :options="drivers" @change="onDriverChange" filter optionLabel="name" placeholder="Select Driver" class="w-full" />
                    </div>

                    <!-- Order Status Select -->
                    <div class="flex-1 min-w-[22%]">
                        <Select v-model="selectedStatus" :options="statusOptions" @change="onStatusChange" optionLabel="label" optionValue="value" placeholder="Select Status" class="w-full" />
                    </div>
                </div>
            </template>

            <Column header="#">
                <template #body="{ index }">
                    <span>{{ getRowCount(index) }}</span>
                </template>
            </Column>

            <Column field="id" header="Order ID">
                <template #body="{ data }">
                    <span>{{ data.id }}</span>
                </template>
            </Column>

            <Column field="driver_name" header="Driver Name">
                <template #body="{ data }">
                    <span>{{ data.driver_name }}</span>
                </template>
            </Column>

            <Column field="pickupLocation" header="Pickup Location">
                <template #body="{ data }">
                    <span>{{ data.pickupLocation }}</span>
                </template>
            </Column>

            <Column field="dropoffLocation" header="Drop off Location">
                <template #body="{ data }">
                    <span>{{ data.dropoffLocation }}</span>
                </template>
            </Column>

            <Column field="orderStatus" header="Order Status">
                <template #body="{ data }">
                    <span>{{ data.orderStatus }}</span>
                </template>
            </Column>

            <Column header="Action">
                <template #body="slotProps">
                    <Button :disabled="slotProps.data.orderStatus !== 'pending'" @click="assignOrder(slotProps.data)" raised severity="warn" label="Assign Order" icon="pi pi-pen-to-square"></Button>
                </template>
            </Column>
        </DataTable>

        <!-- Cursor Pagination Controls -->
        <div class="flex gap-2 mt-3">
            <button class="p-button p-component" @click="prevPage" :disabled="!prevCursor || loading">Prev</button>

            <button class="p-button p-component" @click="nextPage" :disabled="!nextCursor || loading">Next</button>
        </div>
    </div>
</template>

<script>
import api from '@/api';

export default {
    name: 'Orders',
    data() {
        return {
            orders: [],
            drivers: [],
            loading: false,

            cursor: null,
            nextCursor: null,
            prevCursor: null,

            perPage: 20,
            selectedDriver: null,

            timer: null,
            cursorStack: [], // helps going back properly

            selectedStatus: null,

            statusOptions: [
                { label: 'Pending', value: 'PENDING' },
                { label: 'Assigned', value: 'ASSIGNED' },
                { label: 'In Transit', value: 'IN_TRANSIT' },
                { label: 'Completed', value: 'COMPLETED' },
                { label: 'Cancelled', value: 'CANCELLED' }
            ]
        };
    },

    mounted() {
        this.fetchDrivers();
        this.fetchOrders();
    },

    methods: {
        fetchDrivers() {
            api.get('/cp/drivers-select')
                .then((res) => {
                    this.drivers = res.data;
                })
                .catch(console.log);
        },
        fetchOrders(cursor = null) {
            this.loading = true;

            api.get(`/cp/orders`, {
                params: {
                    cursor,
                    perPage: this.perPage,
                    driverId: this.selectedDriver?.id || null,
                    orderStatus: this.selectedStatus || null
                }
            })
                .then((response) => {
                    const payload = response.data;

                    this.orders = payload.data;

                    this.nextCursor = payload?.next_cursor || null;
                    this.prevCursor = payload?.prev_cursor || null;

                    this.cursor = cursor;
                })
                .catch((err) => {
                    console.log(err);
                })
                .finally(() => {
                    this.loading = false;
                });
        },

        onDriverChange() {
            this.cursorStack = [];
            this.cursor = null;
            this.fetchOrders(null);
        },

        onStatusChange() {
            this.cursorStack = [];
            this.cursor = null;
            this.fetchOrders(null);
        },

        nextPage() {
            if (!this.nextCursor) return;

            this.cursorStack.push(this.cursor);
            this.fetchOrders(this.nextCursor);
        },

        prevPage() {
            if (!this.prevCursor) return;

            const previous = this.cursorStack.pop() || null;
            this.fetchOrders(previous);
        },

        assignOrder(order) {
            this.loading = true;
            api.post(`/cp/orders/${order.id}/assign`)
                .then((response) => {
                    this.$toast.add({
                        severity: 'success',
                        summary: 'Success',
                        detail: response.data?.message,
                        life: 3000
                    });
                    this.fetchOrders();
                })
                .catch((errors) => {
                    this.$toast.add({
                        severity: 'error',
                        summary: 'Error !',
                        detail: errors.response.data?.message,
                        life: 3000
                    });
                })
                .finally(() => {
                    this.loading = false;
                });
        },

        getRowCount(index) {
            return index + 1;
        }
    }
};
</script>
