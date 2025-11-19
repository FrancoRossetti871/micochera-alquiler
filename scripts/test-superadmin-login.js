/**
 * Script para probar login como SuperAdmin
 */

async function testSuperAdminLogin() {
  console.log("\n🔐 PROBANDO LOGIN COMO SUPERADMIN\n")

  try {
    const response = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: "admin@micochera.com",
        password: "S3rv3rMaster!42090",
      }),
    })

    const data = await response.json()

    if (data.success) {
      console.log("✅ Login exitoso!")
      console.log("\n📋 Datos del usuario:")
      console.log("  Email:", data.user?.email)
      console.log("  Rol:", data.user?.rol)
      console.log("  Rol ID:", data.user?.rolId)
      console.log("  Rol Nombre:", data.user?.rolNombre)
      console.log("  Es SuperAdmin:", data.user?.isSuperAdmin)
      console.log("\n🍪 Cookie establecida:", response.headers.get("set-cookie") ? "Sí" : "No")
    } else {
      console.log("❌ Login falló")
      console.log("  Mensaje:", data.message)
    }
  } catch (error) {
    console.log("❌ Error:", error.message)
  }
}

testSuperAdminLogin()
