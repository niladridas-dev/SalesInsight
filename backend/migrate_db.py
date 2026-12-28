import sqlite3

connection = sqlite3.connect("salesinsight.db")
cursor = connection.cursor()

columns = [
    column[1]
    for column in cursor.execute("PRAGMA table_info(sales)")
]

if "sale_date" not in columns:
    cursor.execute(
        "ALTER TABLE sales ADD COLUMN sale_date DATE"
    )
    connection.commit()
    print("sale_date column added successfully.")
else:
    print("sale_date column already exists.")

connection.close()