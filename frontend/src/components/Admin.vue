<template>
  <div class="admin-panel card">
    <h2>Панель администратора</h2>
    <div v-if="!isAdmin" class="small">Требуется роль admin для доступа.</div>
    <div v-else>
      <!-- как раньше: меню, создание/редактирование, заказы -->
      <h3>Меню (все)</h3>
      <div v-for="it in items" :key="it.id" style="display:flex;justify-content:space-between;align-items:center;padding:8px 0">
        <div>{{ it.name }} — {{ (it.priceCents/100).toFixed(2) }} €</div>
        <div>
          <button class="btn ghost" @click="editItem(it)">Редакт</button>
          <button class="btn" @click="del(it.id)">Удалить</button>
        </div>
      </div>

      <!-- форма добавления / редакт -->
      <h3>{{ editing ? 'Редактировать' : 'Добавить' }} пункт</h3>
      <form @submit.prevent="submit">
        <input v-model="form.name" placeholder="Название" class="input" required />
        <textarea v-model="form.description" placeholder="Описание" class="input"></textarea>
        <input v-model.number="form.price" placeholder="Цена (€)" class="input" required />
        <input v-model="form.category" placeholder="Категория" class="input" />
        <label class="small">Изображение</label>
        <input type="file" @change="fileChanged" />
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn" type="submit">Сохранить</button>
          <button class="btn ghost" @click="reset">Сброс</button>
        </div>
      </form>

      <h3>Заказы</h3>
      <div v-if="orders.length===0" class="small">Нет заказов</div>
      <div v-for="o in orders" :key="o.id" style="border-top:1px solid #eee;padding:8px 0">
        <div><strong>#{{ o.id }}</strong> {{ o.customer }} — {{ (o.totalCents/100).toFixed(2) }} €</div>
        <div class="small">Статус: {{ o.status }} — {{ new Date(o.createdAt).toLocaleString() }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import { fetchAllMenu, createMenuItem, updateMenuItem, deleteMenuItem, fetchOrders } from '../api.js';
import { authService } from '../auth';

export default {
  data(){ return { items: [], orders: [], form: { name:'', description:'', price:0, category:'' }, file: null, editing: null } },
  computed: {
    isAdmin(){ const u = authService.getUser(); return u && u.role === 'admin'; }
  },
  async mounted(){ if (this.isAdmin) await this.load() },
  methods:{
    async load(){
      try { this.items = await fetchAllMenu(); this.orders = await fetchOrders() } catch(e){ alert('Не удалось загрузить (возможно нет прав)') }
    },
    fileChanged(e){ this.file = e.target.files[0] },
    editItem(it){ this.editing = it.id; this.form = { name: it.name, description: it.description, price: (it.priceCents/100), category: it.category || '' }; },
    reset(){ this.editing = null; this.form = { name:'', description:'', price:0, category:'' }; this.file = null },
    async submit(){
      try {
        const fd = new FormData();
        fd.append('name', this.form.name);
        fd.append('description', this.form.description || '');
        fd.append('priceCents', Math.round(this.form.price * 100));
        fd.append('category', this.form.category || '');
        fd.append('available', 'true');
        if (this.file) fd.append('image', this.file);
        if (this.editing) await updateMenuItem(this.editing, fd); else await createMenuItem(fd);
        await this.load(); this.reset();
      } catch(e){ alert('Ошибка сохранения: ' + (e.response?.data?.error || e.message)) }
    },
    async del(id){
      if (!confirm('Удалить?')) return;
      try { await deleteMenuItem(id); await this.load() } catch(e){ alert('Ошибка удаления') }
    }
  }
}
</script>
