# Integración con Mercado Pago Point

## Descripción

Esta guía explica cómo integrar el sistema de pedidos con las terminales de Mercado Pago Point para imprimir tickets automáticamente al completar un pedido.

## Requisitos

1. **Cuenta de Mercado Pago** con acceso a la API
2. **Terminal Point** configurada y vinculada a tu cuenta
3. **Credenciales de API**:
   - Access Token (de producción o prueba)
   - Device ID de tu terminal Point

## Cómo Obtener las Credenciales

### 1. Access Token

1. Ve a [https://www.mercadopago.com.mx/developers](https://www.mercadopago.com.mx/developers)
2. Inicia sesión con tu cuenta de Mercado Pago
3. Ve a "Tus integraciones" → "Credenciales"
4. Copia el **Access Token de Producción**

### 2. Device ID de la Terminal

1. En el dashboard de Mercado Pago, ve a "Point"
2. Selecciona tu terminal
3. Copia el **Device ID** (identificador único de la terminal)

## Implementación

### Paso 1: Agregar Variables de Entorno

Agrega estas variables en tu proyecto de Vercel:

\`\`\`
MERCADO_PAGO_ACCESS_TOKEN=tu_access_token_aqui
MERCADO_PAGO_DEVICE_ID=tu_device_id_aqui
\`\`\`

### Paso 2: Crear API Route para Mercado Pago

El sistema ya incluye un endpoint `/api/mercadopago/print-ticket` que se encarga de:

1. Recibir los datos del pedido
2. Formatear el ticket
3. Enviar la orden de impresión a la terminal Point

### Paso 3: Activar la Integración

Una vez configuradas las variables de entorno, el sistema automáticamente:

- Detectará cuando un pedido se marca como "Entregado"
- Enviará el ticket a la terminal Point
- Mostrará una notificación de éxito o error

## Formato del Ticket

El ticket incluye:

- Número de pedido
- Fecha y hora
- Lista de productos con cantidades
- Ingredientes/toppings seleccionados
- Total a pagar
- Información del negocio

## Costos

- **API de Mercado Pago**: Gratuita para impresión de tickets
- **Comisiones**: Solo se aplican si procesas pagos (no aplica para solo imprimir)

## Solución de Problemas

### El ticket no se imprime

1. Verifica que las credenciales sean correctas
2. Asegúrate de que la terminal esté encendida y conectada a internet
3. Revisa los logs en Vercel para ver errores específicos

### Error de autenticación

- Verifica que el Access Token sea de producción (no de prueba)
- Asegúrate de que la cuenta tenga permisos para usar Point

### Terminal no responde

- Reinicia la terminal Point
- Verifica la conexión a internet de la terminal
- Contacta al soporte de Mercado Pago si persiste

## Seguridad

- **NUNCA** expongas el Access Token en el código del cliente
- Usa variables de entorno del servidor
- El Access Token debe estar solo en el backend (API Routes)

## Soporte

Para más información:
- [Documentación de Mercado Pago Point](https://www.mercadopago.com.mx/developers/es/docs/mp-point)
- [API Reference](https://www.mercadopago.com.mx/developers/es/reference)
