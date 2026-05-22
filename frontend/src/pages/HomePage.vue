<template>
  <section class="space-y-6">
    <header class="rounded-3xl bg-white p-8 shadow-lg shadow-slate-200/60">
      <p class="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
        AI Knowledge Base
      </p>
      <h1 class="mt-3 text-4xl font-semibold text-slate-900">
        首页
      </h1>
      <p class="mt-4 max-w-3xl text-base leading-7 text-slate-600">
        当前已完成前端最小启动脚手架，后续将在此基础上逐步接入检索、知识管理、分类管理与日志页面。
      </p>
    </header>

    <div class="grid grid-cols-3 gap-6">
      <article class="rounded-3xl bg-white p-6 shadow-md shadow-slate-200/60">
        <h2 class="text-lg font-semibold text-slate-900">路由框架</h2>
        <p class="mt-3 text-sm leading-6 text-slate-500">已接入基础路由与全局守卫。</p>
      </article>
      <article class="rounded-3xl bg-white p-6 shadow-md shadow-slate-200/60">
        <h2 class="text-lg font-semibold text-slate-900">状态管理</h2>
        <p class="mt-3 text-sm leading-6 text-slate-500">已建立 Pinia 用户状态仓库。</p>
      </article>
      <article class="rounded-3xl bg-white p-6 shadow-md shadow-slate-200/60">
        <h2 class="text-lg font-semibold text-slate-900">接口封装</h2>
        <p class="mt-3 text-sm leading-6 text-slate-500">已接入 axios 请求与响应拦截器。</p>
      </article>
    </div>
  </section>
</template>
