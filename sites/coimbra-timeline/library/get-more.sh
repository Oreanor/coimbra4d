#!/bin/sh
# More of the same, found on the way. Run in this folder: sh get-more.sh
get() { mkdir -p "$1"; [ -s "$1/$2" ] && return; j=$(mktemp); curl -sL --max-redirs 8 -c "$j" -b "$j" -m 280 -o "$1/$2.part" -w "$1/$2 %{http_code} %{content_type} %{size_download}\n" "$3" && head -c 4 "$1/$2.part" | grep -q '%PDF' && mv "$1/$2.part" "$1/$2"; rm -f "$j"; }
B=https://estudogeral.uc.pt/bitstream/10316
get lopes-alluvium lopes-solos-aluvionares-do-mondego-em-coimbra.pdf "$B/97320/1/Tese%20Ilda%20Lopes.pdf" &
get calheiros-2017 calheiros-2017-condicoes-geologicas-e-geotecnicas-da-fundacao-para-um-edificio.pdf "$B/82187/1/MGEO-Ant%C3%B3nio%20Calheiros-Disserta%C3%A7%C3%A3o.pdf" &
get tavares-2020 tavares-geotecnia-solos-fundacoes-coimbra.pdf "$B/93607/1/Disertacao_Joaquim%20Tavares_Final.pdf" &
get aap-2023 aap-2023-arqueologia-em-portugal-artigo-10-17-aap-10-17.pdf "https://museuarqueologicodocarmo.pt/publicacoes/outras_publicacoes/IV_congresso_actas/Artigos/G10/Artigo10.17_IVCongAAP.pdf" &
wait
