#!/bin/sh
# The works of the University of Coimbra's open archive, as far as they are not here yet. Run in this folder: sh get.sh
B=https://estudogeral.uc.pt/bitstream/10316
get() { mkdir -p "$1"; [ -s "$1/$2" ] && return; j=$(mktemp); curl -sL --max-redirs 8 -c "$j" -b "$j" --retry 2 -o "$1/$2.part" -w "$1/$2 %{http_code} %{content_type} %{size_download}\n" "$B/$3" && head -c 4 "$1/$2.part" | grep -q '%PDF' && mv "$1/$2.part" "$1/$2"; rm -f "$j"; }
( get mota-2019 mota-2019-estudo-sedimentologico-de-2-sondagens-executadas-em-2019-mota.pdf "93556/1/20191022_TESE_RM_Impressao.pdf"
  get alves-2017 alves-2017-caracterizacao-geologico-geotecnica-do-vale-do-rio-mondego-entre-alves.pdf "82186/1/MGEO_Pedro%20Alves-Disserta%c3%a7%c3%a3o.pdf"
  get silva-museum silva-2015-museu-nacional-de-machado-de-castro-um-ensaio-de-arqueologia-vol1.pdf "29447/1/O%20Museu%20Machado%20de%20Castro%20_%20um%20ensaio%20de%20arqueologia%20urbana%20em%20Coimbra_vol.%20I.pdf"
  get pimentel-paco pimentel-2005-morada-da-sabedoria-i-o-paco-real-de-coimbra-das-origens.pdf "84952/1/Pimentel%20AF%20%e2%80%94%20A%20Morada%20da%20Sabedoria%2020Fev2019-Completo.pdf"
  get trindade-2002 trindade-2002-casa-corrente-em-coimbra-entre-os-finais-da-idade-media-e.pdf "79527/1/2002%20A%20casa%20corrente%20em%20Coimbra.pdf" ) &
( get walls vol1.pdf "31013/1/VOLUME%20I_Fortifica%c3%a7%c3%a3o%20de%20Coimbra%20%3a%20das%20origens%20%c3%a0%20modernidade.pdf"
  get walls vol2.pdf "31013/2/VOLUME%20II_Fortifica%c3%a7%c3%a3o%20de%20Coimbra%20%3a%20das%20origens%20%c3%a0%20modernidade.pdf"
  get walls vol3.pdf "31013/3/VOLUME%20III_Fortifica%c3%a7%c3%a3o%20de%20Coimbra%20%3a%20das%20origens%20%c3%a0%20modernidade.pdf"
  get silva-museum silva-2015-museu-machado-de-castro-um-ensaio-de-arqueologia-urbana-vol2.pdf "29447/2/O%20Museu%20Machado%20de%20Castro_%20um%20ensaio%20de%20arqueologia%20urbana%20em%20Coimbra_vol.%20II.pdf"
  get colour-2014 costa-plano-revestimentos-tradicionais-centros-historicos-vol-1-costa.pdf "25282/1/Bases%20para%20um%20Plano%20de%20Ac%c3%a7%c3%a3o%20da%20Salvaguarda%20dos%20Revestimentos%20e%20Acabamentos%20Tradicionais%20em%20Centros%20Hist%c3%b3ricos%3a%20O%20caso%20de%20estudo%20do%20Plano%20de%20Cor%20do%20Centro%20Hist%c3%b3rico%20de%20Coimbra.pdf" ) &
wait
