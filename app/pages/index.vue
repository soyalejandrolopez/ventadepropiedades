<script setup lang="ts">
useHead({ title: 'ReceptIA — Recepcionista de IA para inmobiliarias' })
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="relative overflow-hidden">
      <div class="absolute inset-0 -z-10 bg-gradient-to-b from-emerald-50 via-white to-white" />
      <div class="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div class="mx-auto max-w-3xl text-center">
          <div class="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-700">
            <span class="relative flex h-2 w-2"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" /><span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span>
            Contesta llamadas 24/7 · Agenda citas · Califica clientes
          </div>
          <h1 class="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
            Tu recepcionista con <span class="text-emerald-600">IA</span> para tu inmobiliaria
          </h1>
          <p class="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">
            Un agente de voz con IA que atiende cada llamada, responde sobre tus propiedades,
            agenda visitas en tu calendario y guarda cada cliente en tu CRM. Sin perder una sola oportunidad.
          </p>
          <div class="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <NuxtLink to="/registro" class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 sm:w-auto">
              Crear mi cuenta gratis
            </NuxtLink>
            <NuxtLink to="/pricing" class="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-8 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50 sm:w-auto">
              Ver precios
            </NuxtLink>
          </div>
          <p class="mt-4 text-sm text-slate-500">Sin tarjeta de crédito · Listo en 2 minutos · Pagos con Wompi</p>
        </div>

        <!-- Mockup de llamada -->
        <div class="mx-auto mt-16 max-w-md">
          <div class="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60">
            <div class="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div class="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>
              </div>
              <div>
                <p class="font-semibold text-slate-900">Llamada entrante · +57 310 555 1234</p>
                <p class="text-xs text-slate-500">ReceptIA está contestando…</p>
              </div>
              <div class="ml-auto rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">En vivo</div>
            </div>
            <div class="space-y-3 pt-4 text-sm">
              <div class="max-w-[85%] rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-2.5 text-slate-700">
                Hola, ¿están disponibles apartamentos de 3 alcobas en Bogotá por menos de 700 millones?
              </div>
              <div class="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-emerald-600 px-4 py-2.5 text-white">
                ¡Claro! Tengo el apartamento en Chapinero Alto, 3 alcobas, 92 m², por $650.000.000. ¿Te gustaría agendar una visita?
              </div>
              <div class="max-w-[85%] rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-2.5 text-slate-700">
                Sí, el sábado a las 10 am.
              </div>
              <div class="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-emerald-600 px-4 py-2.5 text-white">
                ¡Listo! Quedó agendada tu visita el sábado a las 10:00 am. Te confirmamos por WhatsApp. ¿Algo más?
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Funciones -->
    <section id="funciones" class="border-t border-slate-100 bg-white py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Todo lo que tu oficina necesita, en un solo lugar</h2>
          <p class="mt-4 text-lg text-slate-600">Del primer "hola" por teléfono hasta la firma: ReceptIA gestiona toda tu cartera de clientes.</p>
        </div>

        <div class="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div class="rounded-2xl border border-slate-200 p-6 transition hover:border-emerald-300 hover:shadow-md">
            <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" /></svg>
            </div>
            <h3 class="text-lg font-semibold text-slate-900">Agente de voz con IA</h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">Responde cada llamada con una voz natural, en español, califica al cliente y le ofrece las propiedades correctas. Nunca más llamadas perdidas.</p>
          </div>

          <div class="rounded-2xl border border-slate-200 p-6 transition hover:border-emerald-300 hover:shadow-md">
            <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
            </div>
            <h3 class="text-lg font-semibold text-slate-900">Reserva de citas automática</h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">El agente agrega la visita directamente a tu agenda, crea el contacto en el CRM y confirma los datos con el cliente en tiempo real.</p>
          </div>

          <div class="rounded-2xl border border-slate-200 p-6 transition hover:border-emerald-300 hover:shadow-md">
            <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>
            </div>
            <h3 class="text-lg font-semibold text-slate-900">CRM de contactos</h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">Cada llamada se convierte en un contacto con su historial: interés, estado del proceso, notas y próximos pasos.</p>
          </div>

          <div class="rounded-2xl border border-slate-200 p-6 transition hover:border-emerald-300 hover:shadow-md">
            <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75" /></svg>
            </div>
            <h3 class="text-lg font-semibold text-slate-900">Gestión de propiedades</h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">Publica ventas y arriendos con fotos, precios y características. El agente las conoce y las ofrece en cada llamada.</p>
          </div>

          <div class="rounded-2xl border border-slate-200 p-6 transition hover:border-emerald-300 hover:shadow-md">
            <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" /></svg>
            </div>
            <h3 class="text-lg font-semibold text-slate-900">Transcripción y reportes</h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">Revisa cada conversación, su duración y su resultado. Mejora tu atención con datos reales de tus llamadas.</p>
          </div>

          <div class="rounded-2xl border border-slate-200 p-6 transition hover:border-emerald-300 hover:shadow-md">
            <div class="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h3 class="text-lg font-semibold text-slate-900">100% en la nube de Cloudflare</h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">Tu agente corre en Workers con IA, base de datos D1 y pagos con Wompi. Rápido, seguro y en la red de borde.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Cómo funciona -->
    <section id="como-funciona" class="border-t border-slate-100 bg-slate-50 py-20">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Listo en 3 pasos</h2>
          <p class="mt-4 text-lg text-slate-600">De cero a contestando llamadas en menos de una hora.</p>
        </div>
        <div class="mt-14 grid gap-8 md:grid-cols-3">
          <div class="relative rounded-2xl border border-slate-200 bg-white p-6">
            <div class="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-lg font-bold text-white">1</div>
            <h3 class="text-lg font-semibold text-slate-900">Crea tu cuenta</h3>
            <p class="mt-2 text-sm text-slate-600">Regístrate gratis y agrega el nombre de tu inmobiliaria. Configura tu saludo, horario e instrucciones.</p>
          </div>
          <div class="relative rounded-2xl border border-slate-200 bg-white p-6">
            <div class="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-lg font-bold text-white">2</div>
            <h3 class="text-lg font-semibold text-slate-900">Publica tus propiedades</h3>
            <p class="mt-2 text-sm text-slate-600">Sube tus ventas y arriendos con fotos y precios. El agente de voz los conocerá de inmediato.</p>
          </div>
          <div class="relative rounded-2xl border border-slate-200 bg-white p-6">
            <div class="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-lg font-bold text-white">3</div>
            <h3 class="text-lg font-semibold text-slate-900">Conecta tu número</h3>
            <p class="mt-2 text-sm text-slate-600">Vincula un número de teléfono con Vapi y activa el agente. Empezará a contestar y agendar citas automáticamente.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA final -->
    <section class="bg-emerald-700 py-20">
      <div class="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 class="text-3xl font-bold tracking-tight text-white sm:text-4xl">No dejes que otra llamada se pierda</h2>
        <p class="mt-4 text-lg text-emerald-100">Cada llamada sin responder es un cliente que se fue con la competencia. Activa tu recepcionista con IA hoy.</p>
        <NuxtLink to="/registro" class="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-3.5 text-base font-semibold text-emerald-700 shadow-lg hover:bg-emerald-50">
          Empezar gratis →
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
