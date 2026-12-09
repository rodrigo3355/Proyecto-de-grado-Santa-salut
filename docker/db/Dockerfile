FROM postgres:18.0

COPY docker/db/init/00-init.sh /docker-entrypoint-initdb.d/00-init.sh
COPY docker/db/sql/ /opt/santa-salut-sql/

RUN chmod +x /docker-entrypoint-initdb.d/00-init.sh
