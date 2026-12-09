#!/bin/sh
set -e

DOMAIN="${DOMAIN:?falta DOMAIN}"
IP="${IP:?falta IP}"
DAYS="${DAYS:-3650}"
CERT_DIR=/etc/nginx/certs

if [ ! -f "${CERT_DIR}/fullchain.pem" ] || [ "${FORCE_RENEW}" = "1" ]; then

    mkdir -p "${CERT_DIR}"
    openssl req -x509 -nodes -newkey rsa:4096 -days "${DAYS}" \
      -keyout "${CERT_DIR}/ca.key" -out "${CERT_DIR}/ca.crt" \
      -subj "/CN=Santa Salut internal CA" \
      -addext "basicConstraints=critical,CA:TRUE" \
      -addext "keyUsage=critical,keyCertSign,cRLSign"
    openssl req -new -nodes -newkey rsa:2048 \
      -keyout "${CERT_DIR}/privkey.pem" -out "${CERT_DIR}/server.csr" \
      -subj "/CN=${DOMAIN}"
    printf 'subjectAltName=DNS:%s,IP:%s\nextendedKeyUsage=serverAuth\n' "${DOMAIN}" "${IP}" > "${CERT_DIR}/server.ext"
    openssl x509 -req -in "${CERT_DIR}/server.csr" -days "${DAYS}" \
      -CA "${CERT_DIR}/ca.crt" -CAkey "${CERT_DIR}/ca.key" -CAcreateserial \
      -out "${CERT_DIR}/server.crt" -extfile "${CERT_DIR}/server.ext"
    cat "${CERT_DIR}/server.crt" "${CERT_DIR}/ca.crt" > "${CERT_DIR}/fullchain.pem"

fi

exec nginx -g 'daemon off;'