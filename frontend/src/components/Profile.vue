<template>
  <div class="modal">
    <div class="card" style="max-width:420px;margin:40px auto;padding:16px">
      <h3>Профиль</h3>
      <div><strong>Email:</strong> {{ user.email }}</div>
      <div><strong>Имя:</strong> {{ user.name }}</div>
      <div><strong>Роль:</strong> {{ user.role }}</div>
      <div style="margin-top:8px">
        <button class="btn ghost" @click="$emit('close')">Закрыть</button>
      </div>
    </div>
  </div>
</template>

<script>
export default { props: ['user'] }
</script>
