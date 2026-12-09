#!/bin/sh
# El entrypoint oficial de PostgreSQL ejecuta este script solo cuando el volumen está vacío.
# La decisión se toma por archivo, sin consultar la base: si existe el marcador, la carga ya se hizo.
# Se define como función para funcionar tanto si el entrypoint lo ejecuta como si lo hace "source".
init_santa_salut() {
    sql_dir=/opt/santa-salut-sql
    flag=/var/lib/postgresql/.santa_salut_seeded

    if [ -f "$flag" ]; then
        echo "Santa Salut: carga inicial ya realizada ($flag); se omiten main.sql y seeds.sql."
        return 0
    fi

    if [ ! -f "$sql_dir/main.sql" ] || [ ! -f "$sql_dir/seeds.sql" ]; then
        echo "Santa Salut: faltan $sql_dir/main.sql o $sql_dir/seeds.sql." >&2
        return 1
    fi

    echo "Santa Salut: cargando main.sql..."
    if ! psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres -f "$sql_dir/main.sql"; then
        echo "Santa Salut: falló la carga de main.sql." >&2
        return 1
    fi

    echo "Santa Salut: cargando seeds.sql..."
    if ! psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname santa_salut -f "$sql_dir/seeds.sql"; then
        echo "Santa Salut: falló la carga de seeds.sql." >&2
        return 1
    fi

    touch "$flag"
    echo "Santa Salut: carga inicial completada; marcador $flag creado."
}

init_santa_salut
