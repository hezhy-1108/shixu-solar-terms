(() => {
 // Coordinates share a 32 by 32 drawing area so the seasonal brooch sits by the hood.
 const art=[
  ['#588849','M6 27Q14 18 25 5|M12 20Q5 20 6 12Q12 12 12 20Z|M18 14Q15 7 24 6Q25 12 18 14Z'],
  ['#4a87a9','M14 5Q7 14 7 18a5 5 0 0 0 10 0Q17 14 14 5Z|M24 9l-4 8m8 0-3 7M6 25q8 4 15 0'],
  ['#bd5f82','M16 12q-8-12-10-2q-3 4 5 7q-8 4-4 9q6 4 9-3q4 8 9 2q3-5-5-8q9-3 5-8q-5-5-9 3Z|M14 17h4M16 15v4'],
  ['#466a78','M3 13q8-9 14 1q4-4 12-2q-5 5-10 6l1 5-4-4-5 3q2-5 0-6-4 1-8-3Z'],
  ['#747751','M17 3l10 8-11 11L7 12Z|M17 3l-1 19M7 12l20-1M16 22q-7 5 0 8l4-2'],
  ['#447d5b','M15 28Q16 17 25 5|M16 22Q4 20 5 9q11 2 11 13Z|M20 14q8 0 9-9q-7 1-9 9Z'],
  ['#b58a4d','M16 5Q9 6 7 18a9 9 0 0 0 18 0Q23 7 16 5Z|M6 17q10 7 20 0M10 23l12-1'],
  ['#758440','M14 28l5-22|M18 11q-8-1-7-7q6 0 7 7Z|M17 16q-9-1-9-6q7 0 9 6Z|M17 15q9-5 9-1q-3 4-9 1Z'],
  ['#ad7739','M9 29q9-12 13-24M14 22l-5-9m8 5l8-5m-5 1l-4-9m5 7l6-8|M5 26q11-2 20 1'],
  ['#bc7a2e','M15 6a7 7 0 1 0 0 14a7 7 0 0 0 0-14Z|M15 2v2m0 18v3M4 13h2m18 0h4M8 5l2 2m11 11l3 3M6 29l18-4'],
  ['#766a44','M16 23L5 12q10-10 22 0Z|M16 23l-6-13m6 13 5-14m-5 14v7M16 23l11-11'],
  ['#b76986','M16 25Q5 27 4 15q8 0 12 10q4-10 12-10q-1 12-12 10Z|M16 25Q8 13 16 5q8 8 0 20Z'],
  ['#a55757','M5 13q10 1 22 0q-1 14-11 14T5 13Z|M7 15q9 3 18 0M11 19l1 2m5-2v3m4-3-1 2'],
  ['#ad6846','M10 8q6-4 12 0l4 10-6 6h-8l-6-6Z|M10 8h12m-6-5v3m0 4v11M6 27q9 5 20 0'],
  ['#538b90','M4 24Q7 12 27 8q1 11-23 16ZM5 25L24 11|M18 14q-3 5 0 7q4-1 0-7Z'],
  ['#ad7844','M4 18q0-7 12-7t12 7q0 8-12 8T4 18Z|M7 18q8 4 18 0m-13-2v2m5-3 1 2m3-1v2'],
  ['#b48237','M16 13q-4-9-6-7l2 8q-8-6-8-2l7 6q-9 2-5 5l7-3q-1 7 3 7l2-6q6 6 7 2l-4-5q8 0 7-4l-7 1q5-6 1-7l-4 6Z'],
  ['#c26042','M9 12q6-6 14 0q7 3 3 11q-4 8-10 3q-7 5-11-3q-4-10 4-11Z|M16 13l-8-5 6 2 2-6 2 6 6-2-8 5Z'],
  ['#8d5961','M8 8q7-4 17 0v8H8Z|M16 16l-2 12h-5l1-12m5 7 4 3 3-10M9 11h15'],
  ['#6291ae','M16 5v22M6 11l20 10M6 21l20-10|M7 7l3 1m14 15 3 1M23 5l-2 5'],
  ['#54798e','M16 3v26M4 9l24 14M4 23L28 9|M12 6l4 4 4-4m-8 20 4-4 4 4M5 14l5-2m12 8 5-2'],
  ['#9d5463','M6 5h20v23H6ZM6 12h20M6 20h20M13 5v23M20 5v23|M16 15h2v2h-2Z'],
  ['#708398','M5 29Q15 19 25 4M11 23l-1-8m7 3 7-1m-7 1 1-9|M6 8h6m-3-3v6M23 24h6'],
  ['#a24d68','M6 29q8-12 20-21M14 18l-2-8|M23 6q-4-6-5-2q-2 3 2 4q-4 4-1 5q3 0 4-4q2 5 4 2q1-2-2-4q5-1 2-4q-3-1-4 3Z']
 ]
 function paint(canvas,id,shade){
  const [color,paths]=art[id]
  const ctx=canvas.getContext('2d')
  if(!ctx)return
  ctx.setTransform(2,0,0,2,0,0)
  ctx.clearRect(0,0,32,32)
  ctx.lineWidth=1.7;ctx.lineCap='round';ctx.lineJoin='round'
  ctx.fillStyle=shade;ctx.strokeStyle=color
  for(const spec of paths.split('|')){
   const shape=new Path2D(spec)
   if(spec.endsWith('Z'))ctx.fill(shape)
   ctx.stroke(shape)
  }
  canvas.dataset.motif=String(id)
 }
 window.houyaCharms={paint}
})()
