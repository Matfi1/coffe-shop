<template>
  <div class="container">
    <div class="header">
      <h1>Кофейня «Доброго утра»</h1>
      <div style="display:flex;gap:8px;align-items:center">
        <div v-if="user">
          <span class="small">Привет, {{ user.name || user.email }}</span>
          <button class="btn ghost" @click="goProfile">Профиль</button>
          <button class="btn" @click="logout">Выйти</button>
        </div>
        <div v-else>
          <button class="btn ghost" @click="showLogin = true">Войти</button>
          <button class="btn" @click="showRegister = true">Регистрация</button>
        </div>
        <button class="btn ghost" @click="toggleAdminView">Admin</button>
      </div>
    </div>

    <div class="grid">
      <div class="left">
        <div class="card">
          <Menu @add="addToCart" />
        </div>
      </div>

      <div class="right">
        <div class="card">
          <Cart :items="cart" @remove="removeFromCart" @checkout="checkout" />
        </div>
      </div>
    </div>

    <Login v-if="showLogin" @close="showLogin=false" @login="onLogin"/>
    <Register v-if="showRegister" @close="showRegister=false" @register="onRegister"/>
    <Profile v-if="showProfile" :user="user" @close="showProfile=false"/>
    <Admin v-if="showAdmin" />
  </div>
</template>

<script>
import Menu from './components/Menu.vue'
import Cart from './components/Cart.vue'
import Login from './components/Login.vue'
import Register from './components/Register.vue'
import Profile from './components/Profile.vue'
import Admin from './components/Admin.vue'
import { authService } from './auth';

export default {
  components: { Menu, Cart, Login, Register, Profile, Admin },
  data(){ return { cart: [], user: authService.getUser(), showLogin:false, showRegister:false, showProfile:false, showAdmin:false } },
  methods:{
    addToCart(item){ const idx = this.cart.findIndex(i=>i.menuItemId===item.id); if(idx>=0) this.cart[idx].quantity++; else this.cart.push({ menuItemId: item.id, name: item.name, priceCents: item.priceCents, quantity:1 }); },
    removeFromCart(id){ this.cart = this.cart.filter(i=>i.menuItemId !== id) },
    async checkout(customerInfo){
      const payload = { customer: customerInfo.name, phone: customerInfo.phone, items: this.cart.map(i=>({ menuItemId: i.menuItemId, quantity: i.quantity })) };
      try {
        const { default: API } = await import('./api.js');
        const res = await API.post('/api/orders', payload).then(r=>r.data).catch(err=>{ throw err;});
        alert('Заказ принят! Номер: ' + res.id);
        this.cart = [];
      } catch (e) { alert('Ошибка оформления: ' + (e.message || e)) }
    },
    onLogin(payload){ // payload: { accessToken, refreshToken, user }
      authService.saveAuth(payload);
      this.user = payload.user;
      this.showLogin = false;
    },
    onRegister(user){
      this.showRegister = false;
      alert('Регистрация успешна, войдите в систему');
    },
    logout(){ authService.logout(); },
    goProfile(){ this.showProfile = true },
    toggleAdminView(){ this.showAdmin = !this.showAdmin }
  }
}
</script>
