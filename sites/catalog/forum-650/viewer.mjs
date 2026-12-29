import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { buildModel } from './model.mjs'

const $=id=>document.getElementById(id)
const select=key=>[...document.querySelectorAll('[data-'+key+']')]
const views={
  site:{aim:[0,-2,-13.5],eye:[-52,61,97],span:[113,83]},
  spring:{aim:[-8.3,-11.59,4.71],eye:[-13,62,100],span:[7.2,5]},
  plan:{aim:[0,0,-13.5],eye:[0,120,.001],span:[96,69]}
}
const params=new URLSearchParams(location.search)
let year=params.get('year')==='100'?100:650
let view=Object.hasOwn(views,params.get('view'))?params.get('view'):'site'
$('upper').checked=params.get('upper')!=='0'
const silva='../../../library/coimbra/dissertations/owner-2026-12-26/archaeology/silva-museu-nacional-machado-de-castro-vol-1-doc-f180eb1.pdf#page='
const fig='../../coimbra-timeline/library/found/'
function describe(){
  const show=$('upper').checked, late=year===650
  $('badge').textContent='Около '+year+' г. · '+(late?'гипотеза':'реконструкция')
  for(const key of ['year','view'])for(const b of select(key))b.setAttribute('aria-pressed',String(b.dataset[key]===String(key==='year'?year:view)))
  const content=view==='spring' ? late ? [
    'Что стало с фонтаном',
    'В чаше и подводящем канале нашли тёмный грунт с золой, камнями и керамикой. Самые поздние фрагменты позволяют датировать слой запустения началом VI века или позже.',
    'Догадка. К 650 году вода уже скрыта, свод стоит. Высоту засыпки и вид поверхности мы выбрали для сравнения.',
    'Силва · с. 150, датировка',silva+155
  ] : [
    'Под западным сводом',
    'Ширина пространства под сводом 1,92 м, высота 2,65 м. Каменный излив подаёт воду в чашу со стороной около 2 м. За ним начинается узкая галерея.',
    'Измерено при раскопках. Отметка воды и вид наружной кладки условны. Переключите год, сохранив ракурс.',
    'Обмер и фотографии · рис. 142',fig+'forum/forum-aeminium-fig-142-antigo-logradouro-do-paco-episcopal-sector-b-doc-260fdbe.pdf#page=1'
  ] : !show ? [
    'Платформа и фонтан',
    'Верхние объёмы скрыты. Внизу видны два яруса платформы, на западе — фонтан. Откройте его крупным планом и сравните даты.',
    'Условный срез. Пустая площадка показывает границы модели. Она ничего не говорит о количестве построек.',
    'Разрез форума · рис. 210',fig+'forum/forum-aeminium-fig-210-corte-do-forum-claudiano-pela-linha-mediana-i.pdf#page=1'
  ] : view==='plan' ? [
    'След римской планировки',
    'Слева северный торец с лестницей, внизу западный фасад. Корпус в модели занимает 62,2 × 34,5 м без восточного двора.',
    late?'Догадка. Выступы и участки стен привязаны к римским осям. План VII века не сохранился.':'Мнение авторов. План верхнего этажа восстановлен по фундаментам, ордерным деталям и аналогиям.',
    'План римской фазы · рис. 208',fig+'roman/forum-aeminium-fig-208-planta-do-piso-1-do-forum-claudiano-desenho-doc-e24bab3.pdf#page=1'
  ] : late ? [
    'Над криптопортиком',
    'Под площадью уцелели сводчатые галереи. О судьбе построек над ними известно гораздо меньше. Здесь мы оставили три арки и укрыли часть северного крыла кровлей.',
    'Догадка. Отключите верхнюю застройку или откройте «Фонтан». Именно там при раскопках нашли следы перемен.',
    'Силва · с. 324, пробел в данных',silva+329
  ] : [
    'Два яруса арок',
    'С западной стороны перед галереями стоял фонтан. Выше располагались площадь с портиками и римская гражданская базилика.',
    'Мнение авторов. Фундаменты задают габариты, а высота и облик верхних этажей зависят от реконструкции.',
    'Силва · с. 321, реконструкция',silva+326
  ]
  for(const [i,id] of ['heading','note','evidence','reference'].entries())$(id).textContent=content[i]
  $('reference').href=content[4]
}
function launch(){
  const stage=$('stage'),scene=new T.Scene()
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
  const canvas=renderer.domElement
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,350)
  const controls=new OrbitControls(camera,canvas)
  controls.minPolarAngle=.000001; controls.maxPolarAngle=1.525
  controls.minZoom=.42; controls.maxZoom=95
  controls.zoomToCursor=true
  const light=new T.DirectionalLight(0xffedcd,2.1)
  light.castShadow=true
  light.shadow.mapSize.set(2048,2048)
  light.shadow.normalBias=.021
  light.shadow.bias=-.0002
  scene.add(light,light.target,new T.HemisphereLight(0xfff8ee,0xd7c7af,1.74))
  const change=buildModel(scene)
  // Soft contact shadow under the isolated terrain block.
  const pad=document.createElement('canvas')
  pad.width=512;pad.height=384
  const context=pad.getContext('2d')
  context.filter='blur(12px)'
  context.fillStyle='#50402b'
  context.fillRect(50,53,412,285)
  const shade=new T.Mesh(new T.PlaneGeometry(105,76),new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true,opacity:.27,depthWrite:false}))
  shade.rotation.x=-Math.PI/2;shade.position.set(1,-15.33,-13.5);scene.add(shade)
  function render(){
    const unit=stage.clientWidth*camera.zoom/(camera.right-camera.left)
    const length=[.05,.1,.2,.5,1,2,5,10,20,50,100].filter(i=>unit*i<=Math.min(126,stage.clientWidth*.29)).pop()??.05
    $('scale').textContent=String(length).replace('.',',')+' м'
    $('scale').style.width=length*unit+'px'
    renderer.render(scene,camera)
  }
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight
    const [sx,sy]=views[view].span
    const span=Math.max(sx/w,sy/h)
    Object.assign(camera,{top:span*h/2,bottom:-span*h/2,left:-span*w/2,right:span*w/2})
    camera.updateProjectionMatrix()
    renderer.setSize(w,h,false)
    render()
  }
  function display(){
    describe()
    change(year,$('upper').checked)
    renderer.shadowMap.needsUpdate=true
    render()
  }
  function frame(){
    controls.target.fromArray(views[view].aim)
    camera.position.fromArray(views[view].eye).add(controls.target)
    camera.zoom=1
    light.target.position.copy(controls.target)
    light.position.set(-58,89,72).add(controls.target)
    const w=view==='spring'?14:59
    Object.assign(light.shadow.camera,{top:w,bottom:-w,left:-w,right:w,near:1,far:240})
    light.shadow.camera.updateProjectionMatrix()
    controls.update()
    resize()
    display()
  }
  function zoom(factor){
    camera.zoom=T.MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom)
    camera.updateProjectionMatrix();render()
  }
  stage.append(canvas)
  $('fallback').hidden=true
  frame()
  controls.addEventListener('change',render)
  $('upper').onchange=display
  for(const b of select('year'))b.onclick=()=>{year=Number(b.dataset.year);display()}
  for(const b of select('view'))b.onclick=()=>{view=b.dataset.view;frame()}
  $('plus').onclick=()=>zoom(1.3)
  $('minus').onclick=()=>zoom(1/1.3)
  $('reset').onclick=frame
  new ResizeObserver(resize).observe(stage)
  stage.dataset.ready='true'
}
try {launch()} catch(error) {
  console.error(error)
  const fallback=$('fallback')
  fallback.hidden=false
  fallback.dataset.error=String(error)
  fallback.innerHTML='<img src="preview.jpg" alt="Вариант форума около 650 г."><p>Для интерактивной сцены нужен WebGL 2. <a href="README.md">Открыть описание и источники</a></p>'
  document.querySelector('#stage canvas')?.remove()
  year=650;view='site';$('upper').checked=true
  describe()
  for(const button of document.querySelectorAll('button,input'))button.disabled=true
}
