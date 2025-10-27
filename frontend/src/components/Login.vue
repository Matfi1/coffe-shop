<template>
  <div class="modal">
    <div class="card" style="max-width:420px;margin:40px auto;padding:16px">
      <h3>Вход</h3>
      <input v-model="email" class="input" placeholder="Email" />
      <input v-model="password" type="password" class="input" placeholder="Пароль" />
      <div style="display:flex;gap:8px;margin-top:8px">
        <button class="btn" @click="doLogin">Войти</button>
        <button class="btn ghost" @click="$emit('close')">Закрыть</button>
      </div>
      <div v-if="error" class="small" style="color:red">{{ error }}</div>
    </div>
  </div>
</template>

<script>
import { login } from '../api.js';
export default {
  data(){ return { email:'', password:'', error:'' } },
  methods:{
    async doLogin(){
      try {
        const res = await login({ email: this.email, password: this.password });
        // res: { accessToken, refreshToken, user }
        this.$emit('login', res);
      } catch (e) {
        this.error = e.response?.data?.error || e.message || 'Ошибка';
      }
    }
  }
}
</script>
