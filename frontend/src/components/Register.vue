<template>
  <div class="modal">
    <div class="card" style="max-width:420px;margin:40px auto;padding:16px">
      <h3>Регистрация</h3>
      <input v-model="email" class="input" placeholder="Email" />
      <input v-model="name" class="input" placeholder="Имя (необязательно)" />
      <input v-model="password" type="password" class="input" placeholder="Пароль" />
      <div style="display:flex;gap:8px;margin-top:8px">
        <button class="btn" @click="doRegister">Зарегистрироваться</button>
        <button class="btn ghost" @click="$emit('close')">Закрыть</button>
      </div>
      <div v-if="error" class="small" style="color:red">{{ error }}</div>
    </div>
  </div>
</template>

<script>
import { register } from '../api.js';
export default {
  data(){ return { email:'', name:'', password:'', error:'' } },
  methods:{
    async doRegister(){
      try {
        await register({ email: this.email, name: this.name, password: this.password });
        this.$emit('register');
      } catch (e) {
        this.error = e.response?.data?.error || e.message || 'Ошибка';
      }
    }
  }
}
</script>
