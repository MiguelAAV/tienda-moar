# Guion Oficial de Defensa — Examen Final Transversal (TCY0101)
**Sistema:** Tienda MoAr (`v1.0-ET`) | **Ponderación:** Situación Evaluativa 2 — Presentación (60%)  
**Integrantes:** Miguel Arredondo (QA Lead & Backend) & Nicolás Iturrieta (QA Automation & Frontend)  
**Docente:** Christian Álvarez Lobos — Duoc UC  
**Tiempo total máximo:** 20 minutos (**15 min exposición + 5 min demo y preguntas individuales**)

---

## 1. Distribución de Tiempos y Rúbrica AVA (60%)

| Bloque | Diapositivas | Tiempo | Responsable | Criterio Rúbrica AVA Cubierto |
|---|---:|---:|---|---|
| Apertura y Portada | Slide 1–2 | 0:45 | Ambos | Presentación institucional y roles |
| Contexto, Objetivos, Alcance, RF/RNF y Plan | Slide 3–4 | 2:30 | Miguel Arredondo | Plan de pruebas, contexto, RF/RNF y trazabilidad (10%) + Objetivos y alcances (10%) |
| Criterios de Aceptación, Pirámide y Herramientas | Slide 5 | 1:15 | Nicolás Iturrieta | Justificación de herramientas y pruebas manuales vs. automatizadas (10% + Pauta) |
| Unitarias Frontend (Vitest + `tsc -b`) | Slide 6 | 1:30 | Nicolás Iturrieta | Evidencia pruebas unitarias con frameworks (15%) |
| Unitarias Backend (JUnit 5 + Mockito + Maven) | Slide 7 | 1:30 | Miguel Arredondo | Evidencia pruebas unitarias y defensa estructura Maven/JUnit (15%) |
| Análisis Estático (SonarQube + ESLint) | Slide 8 | 1:20 | Nicolás Iturrieta | Evidencia análisis estático SAST y deuda técnica (15%) |
| Seguridad Dinámica (OWASP ZAP) & Carga (JMeter) | Slide 9–10 | 2:20 | Miguel Arredondo | Evidencia DAST + carga/estrés 200 hilos (15%) |
| Automatización E2E (Selenium) & UAT 4 Perfiles | Slide 11–12 | 2:00 | Nicolás Iturrieta | Evidencia automatizadas + análisis resultados UAT 87,04% (15% + 20%) |
| Criterios CA-01..09, FMEA y Plan de Mejora | Slide 13–14 | 1:15 | Miguel Arredondo | Cumplimiento CA-01..09 (20%) + DEF-001..006 + FMEA `NPR2` |
| Conclusiones Grupales e Individuales Críticas | Slide 15 | 1:35 | Ambos | Conclusiones grupales (10%) + Reflexión crítica individual (20%) |
| **Total Exposición** | **1–15** | **15:00** | — | **Cobertura 100% de la rúbrica** |
| **Demo en Vivo + 2 Preguntas por Integrante** | **Slide 16** | **5:00** | Individual | Defensa técnica en vivo (Pauta `IE.2.2.1`) |

---

## 2. Guion Resumido por Bloque

### Bloque 1 — Portada, Contexto, Objetivos y Plan (Slides 1–4 | Miguel, 3:15 min)
- **Slide 1–2:** Presentar el sistema Tienda MoAr `v1.0-ET`, repositorio `github.com/MiguelAAV/tienda-moar`, y los roles de verificación cruzada (Miguel en Backend/Seguridad/JMeter; Nicolás en Frontend/SAST/Selenium/UAT).
- **Slide 3:** Mostrar la arquitectura desacoplada (`React 19 + TS` en `:5173`, `Spring Boot 3.5.8 + JWT` en `:8080`, `MySQL 8.4.3` en `:3306`) y remarcar la frontera **IN-SCOPE PMV** (catálogo, carrito, stock máximo, cupones `CUPON25`/`CUPON50`/`EXPIRADO10`, boleta simulada, CRUD con bloqueo `precio <= 0`, roles SuperAdmin) frente a **OUT-OF-SCOPE** (`CP20` Webpay/SII y `CP40` ERP diferidos explícitamente a Fase 2).
- **Slide 4:** Mostrar la trazabilidad de **RF-01 a RF-39** y **RNF-01 a RNF-07** hacia **46 casos (`CP01–CP46`)** ejecutados en 4 etapas: Ciclo 1 (`27 PASS, 3 FAIL, 14 No Ejec., 2 Dif.`), Ciclo 2 (`44 PASS, 2 Dif.`), Ciclo 3 (`84/100` en P3) y Cierre ET (`100%` brechas cerradas en código real).

### Bloque 2 — Criterios, Herramientas y Unitarias Frontend (Slides 5–6 | Nicolás, 2:45 min)
- **Slide 5:** Enfatizar el **umbral único de rendimiento** (`Prom <= 200 ms`, `P95 <= 250 ms`, `Máx <= 500 ms`, `Error 0%`, `APDEX >= 0,95`) y justificar por qué elegimos Vitest sobre Jest (ESM nativo sin Babel), JUnit 5 + Mockito sobre pruebas acopladas a BD, SonarQube + ESLint para SAST bicapa, ZAP para DAST, JMeter para 200 hilos y manualidad en UAT/WCAG por requerir juicio perceptivo humano.
- **Slide 6:** Mostrar **6 suites Vitest (25/25 PASS en 663 ms)** y explicar el cierre de `DEF-003`: ejecución estricta `tsc -b` detectó 3 errores ocultos (`bootstrap.d.ts`, `ToastManager.tsx` ref, `CartContext.tsx` `type ReactNode`) -> tras corregirlos y conectar las reglas reales en `Carrito.tsx` y `api.ts`, `tsc -b && vite build` y `eslint .` finalizaron con **Exit Code 0**.

### Bloque 3 — Unitarias Backend JUnit/Maven (Slide 7 | Miguel, 1:30 min)
- Explicar la estructura Maven `src/test/java` bajo patrón **AAA (Arrange-Act-Assert)**:
  - `PwebBackendApplicationTests` (1 test, contexto Spring real conectado a MySQL 8.4.3),
  - `JwtServiceTest` (3 tests firma HS256, claims, expiración),
  - `RoleAuthorizationTest` (3 tests aislamiento RBAC HTTP 403),
  - `ProductServiceTest` (4 tests `@Mock`/`@InjectMocks` validando CRUD y rechazo `precio <= 0`).
- Resultado verificado: **`11/11 PASS, 0 fallos, BUILD SUCCESS` (`.\mvnw.cmd test`)**.

### Bloque 4 — Análisis Estático SAST (Slide 8 | Nicolás, 1:20 min)
- Explicar el Dashboard real de **SonarQube Cloud** (`3.7k` LOC, **Quality Gate PASSED**, Duplicación **`0,0%`**, Mantenibilidad **`A`**, complejidad ciclomática máxima **`6 <= 10`**).
- Destacar con transparencia las 2 alertas reportadas: Seguridad `C` (1 Security Hotspot revisado al 100%) y Confiabilidad `D` (17 code smells por `any`, catch vacíos y falta de timeout), explicando exactamente cómo se remediaron (`CartLine`, `AdminUser`, `AbortController 8s`, ESLint `0` errores / `0` advertencias).

### Bloque 5 — DAST OWASP ZAP & Carga JMeter (Slides 9–10 | Miguel, 2:20 min)
- **Slide 9 (ZAP):** Contrastar el escaneo del `21/10/2026` (`2` Medias: falta de CSP CWE-693 y DOMPurify 3.1.6 CVE-2025-26791 en Swagger UI) con el re-escaneo ET del `03/12/2026` sobre `/api/products`: tras añadir CSP, `X-Frame-Options: DENY` y `nosniff` en `SecurityConfig.java` y deshabilitar Swagger UI en `application.properties` (HTTP 404), el escaneo arrojó **0 Altas, 0 Medias y 1 Baja informativa (CWE-497 Unix timestamp)**.
- **Slide 10 (JMeter):** Explicar la evolución desde P2 (solo GET 50 hilos `7,95 ms`) al plan ET de **200 hilos / 800 muestras mixtas** con `server.tomcat.threads.max=200`: `GET /api/products` (`5,47 ms` prom), `POST /api/auth/login` con BCrypt (`94,22 ms` prom), **Consolidado ET `49,85 ms` prom, P95 `101 ms`, máx `111 ms`, `79,8 req/s`, `0,00%` error, APDEX `1,000`**.

### Bloque 6 — Selenium IDE & UAT 4 Perfiles (Slides 11–12 | Nicolás, 2:00 min)
- **Slide 11 (Selenium):** Confirmar **4 suites = 50 comandos reales** en `TiendaMoAr_Selenium_usuarioComun.side` (`22 + 9 + 9 + 10`), sanitizando `localStorage` entre perfiles.
- **Slide 12 (UAT):** Presentar **`47 / 54 pts (87,04%)`** en el cuestionario Duoc UC (13 óptimos, 3 aceptables, 2 mejorables -> supera umbral `>= 80%`) y mostrar las capturas reales de los **4 perfiles** (Cliente nuevo con Boleta #9, Cliente registrado con `cupon25` y tope 8 u., Admin bloqueando `-1000`, SuperAdmin cambiando roles + alerta RBAC).

### Bloque 7 — Criterios, FMEA, Mejoras y Conclusiones (Slides 13–15 | Miguel & Ambos, 2:50 min)
- **Slide 13 (Miguel):** **9/9 Criterios `CA-01` a `CA-09` CUMPLIDOS**, `44/46 PASS (95,65%)`, `2 Diferidos (4,35%)`, `0 FAIL` y veredicto formal de liberación PMV controlada.
- **Slide 14 (Miguel):** **6 defectos cerrados (`DEF-001` a `DEF-006`)**, FMEA con reducción **`NPR1 -> NPR2` entre `90,5%` y `97,9%`** (`378 -> 18`, `336 -> 7`, etc.) y backlog evolutivo `MEJ-01` a `MEJ-05`.
- **Slide 15 (Ambos):**
  - *Grupal (10%):* cierre completo de trazabilidad código-evidencia-informe y calidad PMV verificada.
  - *Individual Miguel (20%):* paso de mediciones superficiales a endurecimiento real en `SecurityConfig.java`, `ProductController.java` y JMeter BCrypt vs lectura.
  - *Individual Nicolás (20%):* paso de mocks y `tsc --noEmit` a reglas reales en UI (`Carrito`, `AdminDashboard`, `api.ts`), compilación `tsc -b` en 0 y UAT en vivo 4 perfiles.

---

## 3. Checklist de Demostración en Vivo (5 minutos — Slide 16)

1. **Servidores activos previamente:**
   - MySQL 8.4.3 en Laragon (`tienda_moar`).
   - Backend en `:8080` (`cd backend && .\mvnw.cmd spring-boot:run`).
   - Frontend en `:5173` (`cd frontend && pnpm run dev`).
2. **Terminal rápida (si el docente pide correr tests en vivo):**
   - Backend JUnit 5: `cd backend && .\mvnw.cmd test` -> 11/11 PASS (`BUILD SUCCESS`).
   - Frontend Vitest + TS: `cd frontend && pnpm test run && pnpm run build` -> 25/25 PASS + `tsc -b` exit 0.
3. **Evidencias HTML / Dashboards listos en pestañas:**
   - `Documentación\ET\Evidencias_ET\ZAP_Reescaneo_DEF002.html`
   - `Documentación\ET\Evidencias_ET\JMeter_Dashboard_ET\index.html`
   - `Documentación\ET\INFORME_EXAMEN_TRANSVERSAL_TIENDA_MOAR.pdf`
4. **Demo rápida en navegador (`http://localhost:5173`):**
   - Admin (`admin@moar.cl`) intentando precio `-1000` -> alerta roja `DEF-001`.
   - Cliente (`cliente.moar@tienda.com`) aplicando `cupon25` (`-25%`) y subiendo cantidad hasta el tope de stock.
   - SuperAdmin (`superadmin@tienda.com`) en `/super-admin` alternando un rol `CLIENTE <-> ADMIN`.

---

## 4. Banco de 10 Preguntas Probables del Docente (Respuestas Listas para `IE.2.2.1`)

1. **¿Cómo está organizado el proyecto de pruebas en Maven/JUnit y qué diferencia hay entre `PwebBackendApplicationTests` y `ProductServiceTest`?**  
   `PwebBackendApplicationTests` usa `@SpringBootTest` para levantar todo el contexto real de Spring Boot y verificar conectividad HikariCP/MySQL; en cambio `ProductServiceTest` usa `@ExtendWith(MockitoExtension.class)` con `@Mock` sobre `ProductRepository` y `@InjectMocks` en `ProductService`, ejecutando pruebas unitarias puras en milisegundos sin depender de base de datos.
2. **¿Por qué eligieron Vitest y JUnit 5 en lugar de otras herramientas?**  
   Vitest comparte exactamente la configuración y transformadores ES/TypeScript de Vite, evitando mantener un stack Babel/Jest separado y ejecutando 6 suites en ~660 ms. JUnit 5 + Mockito es el estándar nativo de `spring-boot-starter-test`, integrado directamente con `maven-surefire-plugin`.
3. **En SonarQube obtuvieron Quality Gate PASSED, ¿por qué entonces tenían Seguridad C y Confiabilidad D?**  
   Porque el Quality Gate evaluaba código nuevo (`0,0%` duplicación), pero el análisis global sobre las 3.7k líneas históricas detectó 1 Security Hotspot (Seguridad `C`) y 17 hallazgos de Confiabilidad `D` (uso de tipo `any`, bloques `catch` vacíos y peticiones sin timeout). Documentamos esa lectura crítica y corregimos esas brechas en `Carrito.tsx`, `CartContext.tsx`, `api.ts` y `SecurityConfig.java`.
4. **¿Qué vulnerabilidad encontró OWASP ZAP respecto a DOMPurify y cómo la mitigaron?**  
   El 21/10 ZAP reportó alerta Media por `DOMPurify v3.1.6` (`CVE-2025-26791`) expuesta dentro del bundle de Swagger UI (`/swagger-ui/`), además de ausencia de CSP (`CWE-693`). Verificamos que la tienda frontend no dependía de DOMPurify, deshabilitamos `springdoc.swagger-ui.enabled` y `api-docs` en `application.properties` (retornando HTTP 404) y agregamos cabeceras `Content-Security-Policy`, `X-Frame-Options: DENY` y `nosniff` en `SecurityConfig.java`, logrando **0 Altas y 0 Medias** en el re-escaneo del 03/12.
5. **¿Por qué en JMeter `POST /api/auth/login` promedia `94,22 ms` frente a `5,47 ms` en `GET /api/products`?**  
   Porque el endpoint de login ejecuta verificación criptográfica **BCrypt** (intencionalmente intensiva en CPU para prevenir ataques de fuerza bruta) más consulta JDBC y emisión de token JWT HS256; mientras que `GET /api/products` es una consulta directa optimizada sobre MySQL. Con `server.tomcat.threads.max=200` ambos cumplieron con `0,00%` de error y promedio total de `49,85 ms`.
6. **¿Por qué no falló ninguna aserción si tuvieron errores ocultos de TypeScript en `DEF-003`?**  
   Porque Vitest y `tsc --noEmit` omiten chequeos estrictos de compilación de proyecto que sí exige `tsc -b` antes de generar el bundle de producción. Al ejecutar `tsc -b` aparecieron 3 errores en `ToastManager.tsx`, `CartContext.tsx` y módulos Bootstrap sin tipos; tras resolverlos logramos Exit Code 0.
7. **¿Cómo evitan que un usuario Cliente cree o borre productos aunque manipule peticiones HTTP fuera de la interfaz React?**  
   Con validación doble capa: aunque el frontend redirige a `/login?from=...` con aviso RBAC, el verdadero cierre está en `SecurityConfig.java`, que exige `hasAnyRole("ADMIN", "SUPER_ADMIN")` para `POST/PUT/DELETE /api/products/**`, verificado con HTTP 403 en `RoleAuthorizationTest`.
8. **¿Qué garantiza `DEF-006` (`AbortController`) frente a una caída del backend?**  
   Envuelve `fetch()` en `frontend/src/api.ts` con un temporizador de `8.000 ms`; si el servidor no responde o cae la red, aborta la petición limpiamente y traduce el error técnico a un mensaje amigable en español sin congelar la interfaz ni dejar promesas colgadas.
9. **¿Qué significa que el veredicto del PMV sea aprobado con liberación controlada?**  
   Significa que los 44 casos ejecutables dentro del alcance PMV pasaron (`95,65%`), los 6 defectos se cerraron y la UAT alcanzó `87,04%`, habilitando su demostración y uso piloto controlado sobre MySQL local; pero prohíbe su salida comercial pública hasta completar la Fase 2 (`CP20` Webpay Plus / SII, `CP40` ERP y despliegue HTTPS).
10. **¿Cómo midieron la reducción de riesgo en FMEA (`NPR1 -> NPR2`)?**  
    Multiplicando Severidad × Ocurrencia × Detección antes y después del parche en código (`NPR = S × O × D`). Por ejemplo, en `FMEA-01` (`DEF-001` precio `<= 0`), la severidad se mantiene en `9`, pero al incorporar validación API + UI la ocurrencia baja de `7` a `1` y la dificultad de detección de `6` a `2`, reduciendo el riesgo de `378` a `18` (`95,2%` de mitigación).
