# Gestión de Residencias — sitio estático

Versión en HTML + CSS + JavaScript (sin Next.js) de https://www.gestionderesidencias.com.py/

## Ver el sitio

Doble clic en `docs/index.html`. No necesita servidor ni internet (salvo el QR de WhatsApp en computadora).

## Estructura

```
docs/
  index.html                  página principal
  404.html
  assets/
    css/site.css              estilos
    js/main.js                idiomas, menú, FAQ, formulario a WhatsApp, etc.
    js/i18n.js                textos en ES / EN / PT
    img/  video/  fonts/  vendor/font-awesome/
```

Para cambiar un texto, editarlo en `docs/assets/js/i18n.js` (y en `docs/index.html` para el español, que es lo que se ve al cargar).

## Publicar gratis en GitHub Pages

1. Crear un repositorio en GitHub y subir este proyecto, con la carpeta `docs/` completa.
2. En el repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Elegir la rama `main` y la carpeta **`/docs`**, y guardar.
4. En un par de minutos queda en `https://<usuario>.github.io/<repo>/`.

Para usar el dominio propio, cargarlo en **Settings → Pages → Custom domain** y apuntar el DNS a GitHub.
