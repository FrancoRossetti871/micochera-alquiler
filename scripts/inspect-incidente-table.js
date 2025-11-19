const sql = require('mssql');

const config = {
  server: '127.0.0.1',
  port: 1433,
  database: 'AlquiloMiCochera',
  user: 'appuser',
  password: 'App1234!',
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true,
  },
};

async function inspectTable() {
  try {
    console.log('Conectando a la base de datos...');
    const pool = await sql.connect(config);
    
    console.log('\n📋 Columnas de la tabla Incidente:\n');
    const result = await pool.request().query(`
      SELECT 
        COLUMN_NAME, 
        DATA_TYPE, 
        IS_NULLABLE,
        CHARACTER_MAXIMUM_LENGTH
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'Incidente'
      ORDER BY ORDINAL_POSITION
    `);
    
    result.recordset.forEach((row, index) => {
      const length = row.CHARACTER_MAXIMUM_LENGTH ? `(${row.CHARACTER_MAXIMUM_LENGTH})` : '';
      const nullable = row.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL';
      console.log(`${index + 1}. ${row.COLUMN_NAME} - ${row.DATA_TYPE}${length} ${nullable}`);
    });
    
    await pool.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

inspectTable();
