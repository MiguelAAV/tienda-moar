# Guion Oficial de Defensa — Examen Final Transversal (TCY0101)
**Sistema:** Tienda MoAr (`v1.0-ET`) | **Ponderación:** Situación Evaluativa 2 — Presentación Individual (60%)  
**Integrantes:** Miguel Arredondo (QA Lead & Backend) & Nicolás Iturrieta (QA Automation & Frontend)  
**Docente:** Christian Álvarez Lobos — Duoc UC  
**Tiempo total máximo:** 20 minutos (**15 min exposición + 5 min demo y preguntas individuales**)

> **Nota crítica de evaluación individual:** En la rúbrica AVA, 6 de los 7 criterios (90% del peso de la presentación) se evalúan **de forma individual**. Aunque el reparto siguiente ordena la exposición en sala, **ambos integrantes deben poder exponer y defender cualquier lámina del deck completo**, incluidas pruebas unitarias Java/Vitest, JaCoCo, ZAP, JMeter, Selenium y UAT.

---

## 1. Distribución de Tiempos y Rúbrica AVA (60%)

| Bloque | Diapositivas | Tiempo | Responsable Referencial | Criterio Rúbrica AVA Cubierto |
|---|---:|---:|---|---|
| Apertura y Portada | Slide 1–2 | 0:45 | Ambos | Presentación institucional, roles y agenda |
| Contexto, Objetivos, Alcance y R.1–R.34 | Slide 3–4 | 2:30 | Miguel Arredondo | Plan de pruebas, contexto, R.1–R.34 -> CP01–CP46 (10%) + Objetivos y alcances (10%) |
| Criterios, Pirámide y Herramientas | Slide 5 | 1:15 | Nicolás Iturrieta | Justificación de herramientas y estrategia híbrida manual/automatizada (10% + Pauta) |
| Unitarias Frontend (`src/utils/` + V8 + `tsc -b`) | Slide 6 | 1:30 | Nicolás Iturrieta | Evidencia pruebas unitarias reales sobre código compartido y cobertura 96,61% (15%) |
| Unitarias + Integración Backend (`MockMvc`/`@MockitoBean`/`JaCoCo`) | Slide 7 | 1:30 | Miguel Arredondo | Evidencia 14/14 pruebas reales, integración Producto->Compra, Maven y Eclipse (15%) |
| Análisis Estático (SonarQube + ESLint) | Slide 8 | 1:20 | Nicolás Iturrieta | Dashboard SonarQube C/D transparente y remediación local `tsc -b` / ESLint (15%) |
| Seguridad DAST (OWASP ZAP Completo) & Carga/Estrés (JMeter) | Slide 9–10 | 2:20 | Miguel Arredondo | ZAP API `0/0` vs `:5173` dev-server + Carga `200h` / Estrés `500–1.000h` (15%) |
| Automatización E2E (Selenium) & UAT + Browser Metrics | Slide 11–12 | 2:00 | Nicolás Iturrieta | Selenium 50 cmds (transparencia aserciones) + UAT `87,04%` + FCP/WCAG/Responsive (15% + 20%) |
| Criterios CA-01..09, FMEA y Métricas QA | Slide 13–14 | 1:15 | Miguel Arredondo | `43/46 PASS` (`100%` PMV), acta `v1.0-ET`, `DRE 100%`, `1,62 DEF/KLOC` y FMEA `NPR2` (20%) |
| Conclusiones Grupales y Autocrítica Individual | Slide 15 | 1:35 | Ambos | Bloque grupal (10%) + qué cambiaríamos, riesgo aceptado y qué haríamos distinto (20%) |
| **Total Exposición** | **1–15** | **15:00** | — | **Cobertura 100% de la rúbrica** |
| **Demo Eclipse + 2 Preguntas por Integrante** | **Slide 16** | **5:00** | Individual | Defensa técnica en vivo (Pauta `IE.2.2.1`) |

---

## 2. Guion Resumido por Bloque

### Bloque 1 — Portada, Contexto, Objetivos y R.1–R.34 (Slides 1–4 | Miguel, 3:15 min)
- **Slide 1–2:** Presentar Tienda MoAr `v1.0-ET` (`github.com/MiguelAAV/tienda-moar`, tag `v1.0-ET`), aclarando que ambos integrantes dominan todo el proceso y el repositorio completo.
- **Slide 3:** Arquitectura (`React 19 + TypeScript` `:5173`, `Spring Boot 3.5.8 + JWT` `:8080`, `MySQL 8.4.3` `:3306`) y frontera **IN-SCOPE PMV** vs **OUT-OF-SCOPE** (`CP20` Webpay/SII y `CP40` ERP diferidos a Fase 2).
- **Slide 4:** Conciliación explícita desde los **34 requisitos originales de Prueba 1 (`R.1`–`R.34`: 18 RF + 16 RNF)** en el Anexo A hacia los `46` casos `CP01–CP46`, junto al cronograma real con fechas y responsables (`05/10` a `03/12/2026`).

### Bloque 2 — Criterios, Herramientas y Unitarias Frontend (Slides 5–6 | Nicolás, 2:45 min)
- **Slide 5:** Explicar el **umbral único** (`Prom <= 200 ms`, `P95 <= 250 ms`, `Máx <= 500 ms`, `Error 0%`, `APDEX >= 0,95`) y justificación de herramientas frente a alternativas.
- **Slide 6:** Mostrar cómo eliminamos la duplicación de lógica en Vitest: las 6 suites (`25/25 PASS` en `936 ms`) importan directamente funciones reales de **`frontend/src/utils/`** (`authUtils.ts`, `cart.ts`, `cartStock.ts`, `coupons.ts`, `securityUtils.ts`) y `assets/products.ts`, consumidas también por la UI real (`Login`, `Carrito`, `CartContext`, `Productos`, `api.ts`). Reporte **`@vitest/coverage-v8`**: **`93,75%` statements, `86,2%` branches, `100%` funciones, `96,61%` líneas**, más `tsc -b && vite build` y `eslint .` en `Exit Code 0` (`DEF-003`).

### Bloque 3 — Unitarias + Integración Backend (`MockMvc`, `@MockitoBean`, `JaCoCo`) (Slide 7 | Miguel, 1:30 min)
- Explicar nuestras **5 clases / 14 pruebas reales** verificadas en `.\mvnw.cmd test` (`BUILD SUCCESS`):
  - **`ProductControllerTest` (`5` tests con `@WebMvcTest` + `@MockitoBean ProductRepository` + `verify()`):** prueba el controlador real HTTP 200 y rechazos HTTP 400 (`precio = -1000`, `precio = 0`, `stock = -5`) verificando `never().save(...)`.
  - **`ProductOrderIntegrationTest` (`1` test `@SpringBootTest` + `MockMvc` + `@Transactional`):** cumple la pauta de **integración Producto -> Compra** creando un producto como `ADMIN` (`POST /api/products`) y generando la orden como `CLIENTE` (`POST /api/orders`) con persistencia verificada en `OrderRepository` y rollback automático.
  - **`RoleAuthorizationTest` (`4` tests `@SpringBootTest` + `MockMvc` sobre `SecurityConfig.java`):** HTTP `403 Forbidden` real para `CLIENTE` en `DELETE /api/products/1`, `403` para `ADMIN` en `/api/admin/users`, `200` para `SUPER_ADMIN` y cabeceras `CSP`/`DENY`/`nosniff`.
  - **`JwtServiceTest` (`3` tests)** + **`PwebBackendApplicationTests` (`1` test MySQL 8.4.3)**.
- Mostrar captura real de consola + reporte **`JaCoCo 0.8.13`** (`40%` instrucciones globales en `13` clases; `100%` `SecurityConfig`, `JwtService`, `OrderController`, `WebConfig`; `78,3%` líneas / `100%` métodos `ProductController`).

### Bloque 4 — Análisis Estático SAST (Slide 8 | Nicolás, 1:20 min)
- Mostrar Dashboard **SonarQube Cloud** (`Quality Gate PASSED`, `0,0%` duplicación, Mantenibilidad `A`, CC máx. `6`), explicando con transparencia Seguridad `C` (`1` hotspot revisado) y Confiabilidad `D` (`17` smells por `any`/excepciones), corregidos localmente (`src/utils/`, `tsc -b` y `eslint .` en `0`), aclarando que la captura de nube corresponde al análisis previo.

### Bloque 5 — OWASP ZAP Completo & Estrés Escalonado JMeter (Slides 9–10 | Miguel, 2:20 min)
- **Slide 9 (ZAP):** Contrastar escaneo `21/10` (`2` Medias: `CSP` + `DOMPurify 3.1.6`) vs `ZAP_Reescaneo_Completo_ET.html` (`03/12`, spider 15 URLs API + 12 URLs `:5173` + `activeScan`): API `:8080` queda limpia (**0 Altas / 0 Medias**, Swagger en HTTP 404 sin DOMPurify); las `2` alertas Medias corresponden únicamente al dev-server local Vite (`:5173`, mitigables con proxy Nginx en Fase 2). Mostrar `curl.exe` real sin ediciones.
- **Slide 10 (JMeter):** Mostrar carga nominal `200h` (`49,85 ms` prom, `APDEX 1,000`) **y estrés escalonado real**: `200h` (`60,02 ms`) -> `500h` (`533,83 ms`, saturación pool/BCrypt en techo `~159 req/s`) -> `1.000h` (`794,16 ms`, `P95 1.462 ms`, **`0,00%` errores**). Explicar honestamente `DEF-005` como brecha de diseño de prueba en P2 (al ser `threads.max=200` el default de Tomcat).

### Bloque 6 — Selenium IDE, UAT y Métricas de Navegador (Slides 11–12 | Nicolás, 2:00 min)
- **Slide 11:** 4 suites (`50` comandos reales en `.side`), reconociendo como mejora evolutiva añadir aserciones estrictas `assertText`/`Playwright` (`MEJ-05`).
- **Slide 12:** UAT **interna** (realizada el `03/12/2026` por el equipo bajo los 4 roles -> `47/54 = 87,04%`, reconociendo ausencia de panel externo como limitación), junto a métricas medidas en Chromium (`FCP = 1,06 s`, contraste WCAG `4,50:1` a `15,43:1`, Tablet `0 px` overflow y hallazgo móvil `+25 px` en botón `Registrarse` -> `MEJ-06`).

### Bloque 7 — Verificación CA-01..09, FMEA, Métricas QA y Crítica Individual (Slides 13–15 | Miguel & Ambos, 2:50 min)
- **Slide 13:** **`43/46 PASS (93,5% global / 100% ejecutable PMV)`**, `2` Diferidos (`CP20`, `CP40`), `1` No Ejecutado (`CP34` catálogo `>100` vs `23` productos en BD), `0` FAIL. Dictamen e **Acta de Aceptación** `v1.0-ET`.
- **Slide 14:** `DEF-001` a `DEF-006` cerrados (`DRE = 100%`, `1,62 DEF/KLOC`, `76,1%` automatizado), FMEA `NPR1 -> NPR2` (`90,5%–97,9%` reducción) y backlog `MEJ-01` a `MEJ-06`.
- **Slide 15 (Evaluación Grupal 10% + Individual 20%):** Exponer con voz propia las decisiones técnicas reales que cambiaríamos, los riesgos aceptados en el PMV (`JaCoCo 40%`, saturación `>500h`, UAT interna, `+25 px` móvil) y qué implementaríamos desde el Sprint 1 en un proyecto comercial (CI/CD con cobertura, ZAP autenticado con JWT, Playwright assertions y UAT externa).

---

## 3. Checklist de Demostración en Vivo (5 minutos — Slide 16)

1. **Eclipse IDE abierto previamente:** Proyecto `backend/` importado como *Existing Maven Project* -> ejecutar **`Run As > JUnit Test`** para mostrar las **14 pruebas en verde** (`ProductControllerTest`, `ProductOrderIntegrationTest`, `RoleAuthorizationTest`, `JwtServiceTest`, `PwebBackendApplicationTests`).
2. **Servidores activos:** MySQL 8.4.3 (Laragon), Backend (`.\mvnw.cmd spring-boot:run`) y Frontend (`pnpm run dev`).
3. **Consola / Cobertura:** `cd frontend && pnpm run coverage && pnpm run build` (`25/25`, `96,61%` líneas, `tsc -b` 0 errores) y abrir `backend\target\site\jacoco\index.html`.
4. **Reportes HTML:** `ZAP_Reescaneo_Completo_ET.html` y `JMeter_Stress_Dashboard_ET\index.html`.
5. **Flujo vivo (`http://localhost:5173`):** Admin bloqueando `-1000` (`HTTP 400`), Cliente aplicando `cupon25` (`-25%`) y límite de stock, SuperAdmin cambiando roles en `/super-admin`.

---

## 4. Banco de 10 Preguntas Probables del Docente (`IE.2.2.1`)

1. **¿Qué diferencia hay entre `@WebMvcTest` en `ProductControllerTest` y `@SpringBootTest` en `ProductOrderIntegrationTest`?**  
   `@WebMvcTest` carga únicamente la capa web MVC (`ProductController`) aislando `ProductRepository` con `@MockitoBean` y verificando con `verify(...)` sin tocar MySQL; mientras `@SpringBootTest + @AutoConfigureMockMvc + @Transactional` levanta todo el contexto real (Spring Security, JPA/Hibernate, MySQL) para probar la integración completa Producto -> Compra con rollback automático al terminar.
2. **¿Cómo comprueban realmente el HTTP 403 en `RoleAuthorizationTest`?**  
   Usamos `MockMvc` con `@WithMockUser(roles = "CLIENTE")` y `@WithMockUser(roles = "ADMIN")` enviando peticiones reales a `DELETE /api/products/1` y `GET /api/admin/users` contra los filtros de `SecurityConfig.java` y `@PreAuthorize`, esperando `status().isForbidden()` (HTTP 403 real).
3. **¿Cómo se asegura que Vitest no prueba código inventado dentro del test?**  
   Extrajimos las reglas puras a `frontend/src/utils/` (`authUtils.ts`, `cart.ts`, `cartStock.ts`, `coupons.ts`, `securityUtils.ts`) importadas tanto por las 6 suites Vitest como por los componentes productivos (`Login.tsx`, `Carrito.tsx`, `CartContext.tsx`, `Productos.tsx`, `api.ts`), midiendo **`96,61%` de líneas** con `@vitest/coverage-v8`.
4. **¿Cómo interpretan la cobertura JaCoCo de `40%` en backend?**  
   Es una métrica honesta: priorizamos el `100%` de instrucciones en `SecurityConfig`, `JwtService`, `OrderController` y `WebConfig`, más `78,3%` de líneas (`100%` de métodos) en `ProductController`; los controladores/servicios con menor cobertura (`AuthController`, `UserServiceImpl`) se validaron mediante JMeter y UAT manual, quedando su ampliación unitaria en el backlog.
5. **En el ZAP completo (API + Frontend) aparecen 2 alertas Medias que antes no salían, ¿por qué?**  
   Porque el escaneo focalizado solo auditaba `:8080/api/products` (donde `SecurityConfig.java` sí inyecta `CSP`, `DENY` y `nosniff` dando `0` Altas y `0` Medias, y Swagger retorna `404` sin `DOMPurify`). Al ampliar spider y activeScan a `:5173`, el servidor de desarrollo Vite local no agrega esas cabeceras HTTP por defecto; en producción se configuran en Nginx/Vercel.
6. **¿Por qué en JMeter el promedio sube de `60 ms` (200h) a `533 ms` (500h) y `794 ms` (1.000h)?**  
   Porque el pool por defecto de Tomcat es de 200 hilos y `POST /api/auth/login` ejecuta hashing **BCrypt** intensivo en CPU; sobre 200 usuarios simultáneos las peticiones esperan en cola hasta saturar en ~159 req/s, manteniendo `0,00%` errores HTTP hasta 1.000 hilos. Además reconocemos que `DEF-005` fue una mejora de diseño del proceso de prueba respecto a P2.
7. **¿Por qué `CP34` (> 100 productos) figura como No Ejecutado en el informe final?**  
   La base de datos de demostración del PMV tiene `23` productos activos cargados; no es honesto marcar `PASS` en `>100` productos sin haber poblado ese volumen, por lo que queda documentado con transparencia fuera de las `43` pruebas aprobadas.
8. **¿Qué detectaron al medir el frontend real con Chromium (`CP26`, `CP29`, `CP32`)?**  
   `FCP` real de `1,06 s` (cumple `<= 1,8 s`), contraste WCAG `4,50:1` (botón primario) a `15,43:1` (títulos), `0 px` de desborde horizontal en Tablet `1024px` y Desktop `1440px`, y un desborde menor de `+25 px` en el botón `Registrarse` a `375 px` móvil, registrado como mejora `MEJ-06`.
9. **¿Qué es DRE y qué densidad de defectos obtuvo el equipo?**  
   `DRE` (Defect Removal Efficiency) = defectos cerrados pre-entrega / total de defectos (`6 / 6 = 100%`), y densidad de defectos = `6 / 3,7 KLOC = 1,62 defectos/KLOC` sobre el monorepo medido por SonarQube.
10. **¿Qué riesgo asumieron conscientemente en la liberación `v1.0-ET`?**  
    Además de diferir Webpay/SII (`CP20`) y ERP (`CP40`) a Fase 2, aceptamos liberar el PMV académico con UAT conducida internamente, cobertura JaCoCo focalizada (`40%` global), servidor Vite sin cabeceras HTTP proxy en desarrollo y el detalle móvil `+25 px` (`MEJ-06`), todos acotados explícitamente en el Acta de Aceptación.
