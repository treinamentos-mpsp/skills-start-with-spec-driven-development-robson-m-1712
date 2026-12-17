# Intenção: planejamento semanal com previsão do tempo

## Intenção

Evoluir o Weather App para ajudar uma pessoa a planejar os próximos dias
depois de escolher uma cidade, preservando a consulta de clima atual que já
existe.

## Valor esperado

A pessoa usuária consegue tomar decisões para a semana sem repetir buscas ou
consultar outra aplicação para conhecer a tendência do tempo.

## Resultados desejados

- Depois de buscar e selecionar uma cidade, a pessoa usuária continua vendo
   o clima atual.
- A mesma experiência apresenta a previsão dos próximos 7 dias para a cidade
   selecionada.
- Cada dia apresenta a data, a condição climática e as temperaturas máxima e
   mínima.

## Restrições

- A intenção descreve resultados observáveis, não componentes, tipos,
   endpoints ou parâmetros de API.
- O comportamento atual deve ser preservado durante a evolução.
- Previsão horária, cidades favoritas e notificações não fazem parte deste
   pedido.

## Decisões de apresentação

- A previsão é identificada pela região acessível "Previsão de 7 dias para
   {cidade}".
- Cada dia apresenta a data no formato brasileiro, as temperaturas máxima e
   mínima em Celsius e a condição climática.