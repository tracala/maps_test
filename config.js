const maxZoom=22;
const minZoom=2; //4

const DELAY=1000;
const USE_FGB=true;

const murl=document.location.href.toLowerCase();
let DEFAULT_COLOR='AA0000';


let LITE_MODE=false;

let MIN_ZOOM_FOR_DATA_=9;



let LAYER_TO_LOAD_=null;
let CLICK_TEMPLATE_;
let LABEL=null;
let initial_zoom;
let istopojson=false;


let coef=400; //10;
let map;
let debug;


initial_coordinates=[-5.931243896484375,43.27820513231556];
initial_zoom=9;
CLICK_TEMPLATE_="<p>Referencia: <b>${REFCAT}</b></p><p>Area: <b>${AREA}</b></p>";


let url_params = new URLSearchParams(document.location.search);

let coef_overwrite=url_params.get("coef_overwrite");
if(coef_overwrite) {
	coef=parseFloat(coef_overwrite);
	console.log('coef_overwrite',coef);
}

let lite=url_params.get('lite');
if(lite && lite.toLocaleLowerCase()==='true') {
	LITE_MODE=true;
	console.log('LITE_MODE');
}


function withPattern(s){
	let ar=with_pattern.toLowerCase().split(',');

	return ar.indexOf(s.toLowerCase())>=0;
}


function links_campos(s){
	return '';
	//https://sig4.tragsatec.es/ http://sig-pc.tragsatec.es:20483/
	let ar=s.split(',');
	ar=ar.map((s)=>{return s.trim()});
	ar=ar.map((s)=>'<a href="${'+s+'}"  target="_blank">'+s+'</a> ');
	let ss=ar.join('');
	ss='<p>'+ss+'</p>';
	return ss;
}


if(murl.indexOf('?swc')>0){
	MIN_ZOOM_FOR_DATA_=10;
	LAYER_TO_LOAD_='swc';
	CLICK_TEMPLATE_="${id_session}";
    initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=7;
}else
if(murl.indexOf('?mundo')>0){
	MIN_ZOOM_FOR_DATA_=0;
	LAYER_TO_LOAD_='mundo';
	CLICK_TEMPLATE_="<p>Pais: <b>${NAME_0}</b><p>Reg: <b>${NAME_1}</b><p>Prov: <b>${NAME_2}</b>";
    initial_coordinates=[-4.255267599609965,40.247621510212895];
	initial_zoom=3;
}else
if(murl.indexOf('?codigos_postales')>0){
	MIN_ZOOM_FOR_DATA_=6;
	LAYER_TO_LOAD_='codigos_postales';
	CLICK_TEMPLATE_="<p>Codigo: <b>${CUSEC}</b></p><p>Municipio: <b>${NMUN}</b></p>";
    initial_coordinates=[-4.255267599609965,40.247621510212895];
	initial_zoom=7;
}else
if(murl.indexOf('?distritos')>0){
	MIN_ZOOM_FOR_DATA_=6;
	LAYER_TO_LOAD_='distritos10m';
	CLICK_TEMPLATE_="<p>Codigo: <b>${CUSEC}</b></p><p>Municipio: <b>${NMUN}</b></p>";
    initial_coordinates=[-4.255267599609965,40.247621510212895];
	initial_zoom=7;
}else
if(murl.indexOf('?curvas50')>0){
	MIN_ZOOM_FOR_DATA_=5;
	LAYER_TO_LOAD_='curvas50';
	CLICK_TEMPLATE_="<p>Cota: <b>${COTA}</b></p><p>Categoria: <b>${CATEG_0202}</b></p>";
    initial_coordinates=[-4.255267599609965,40.247621510212895];
	initial_zoom=5;
}else
if(murl.indexOf('?curvas1')>0){
	MIN_ZOOM_FOR_DATA_=5;
	LAYER_TO_LOAD_='curvas1';
	CLICK_TEMPLATE_="<p>Cota: <b>${COTA}</b></p><p>Categoria: <b>${CATEG_0202}</b></p>";
    initial_coordinates=[-4.255267599609965,40.247621510212895];
	initial_zoom=5;
}else
if(murl.indexOf('?curvas')>0){
	MIN_ZOOM_FOR_DATA_=5;
	LAYER_TO_LOAD_='curvas';
	CLICK_TEMPLATE_="<p>Cota: <b>${COTA}</b></p><p>Categoria: <b>${CATEG_0202}</b></p>";
    initial_coordinates=[-4.255267599609965,40.247621510212895];
	initial_zoom=5;
}else
if(murl.indexOf('?rustica')>0){
	MIN_ZOOM_FOR_DATA_=11; //12
	LAYER_TO_LOAD_='rustica';
 	CLICK_TEMPLATE_="<p>Referencia: <b>${REFCAT}</b></p><p>Area: <b>${AREA}</b></p>";
	initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=9;
 }else
if(murl.indexOf('?urbana')>0){
    MIN_ZOOM_FOR_DATA_=9;
	LAYER_TO_LOAD_='parcelas_catastro';
	CLICK_TEMPLATE_="<p>Referencia: <b>${REFCAT}</b></p><p>Area: <b>${AREA}</b></p>";
	initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=9;
 }else
if(murl.indexOf('?limite_municipio')>0){
	MIN_ZOOM_FOR_DATA_=6;
	LAYER_TO_LOAD_='limite_municipio';
	CLICK_TEMPLATE_="<p>Codigo: <b>${natcode}</b></p><p>Municipio: <b>${municipio}</b></p>";
    initial_coordinates=[-4.255267599609965,40.247621510212895];
	initial_zoom=7;
 }else
if(murl.indexOf('?cauces')>0){
	MIN_ZOOM_FOR_DATA_=7; //12
	LAYER_TO_LOAD_='cauces_5000';
 	CLICK_TEMPLATE_="<p>Nombre: <b>${NOMBRE}</b></p><p>Tipo: <b>${ID_TIPO}</b></p>";
	initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=7;
 }else
if(murl.indexOf('?cuencas5')>0)
	{
	MIN_ZOOM_FOR_DATA_=7; //12
	LAYER_TO_LOAD_='cuencas5';
 	CLICK_TEMPLATE_="<p>Nombre: <b>${Nom_Rio}</b></p><p>Longitud: <b>${LngTramo_m}</b></p>";
	initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=7;
 }else
if(murl.indexOf('?cuencas')>0)
	{
	MIN_ZOOM_FOR_DATA_=12; //12
	LAYER_TO_LOAD_='cuencas';
 	CLICK_TEMPLATE_="<p>Nombre: <b>${Nom_Rio}</b></p><p>Longitud: <b>${LngTramo_m}</b></p>";
	initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=7;
 } else
if(murl.indexOf('?rios')>0)
	{
	MIN_ZOOM_FOR_DATA_=6; //12
	LAYER_TO_LOAD_='rios';
 	CLICK_TEMPLATE_=" <p>cod_mar: <b>${cod_mar}</b></p><p>PFAFRIO: <b>${PFAFRIO}</b></p><p>COD_UNI: <b>${COD_UNI}</b></p><p>nom_rio: <b>${nom_rio}</b></p><p>Shape_Leng: <b>${Shape_Leng}</b></p><p>color: <b>${color}</b></p><p>Long_Rio_m: <b>${Long_Rio_m}</b></p>";
	initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=7;
	LABEL='nom_rio';
	DEFAULT_COLOR='0000EE';
	//istopojson=false;
 } else
if(murl.indexOf('?unidad_geologica')>0)
	{
	MIN_ZOOM_FOR_DATA_=7; //12
	LAYER_TO_LOAD_='unidad_geologica';
 	CLICK_TEMPLATE_="<p>Nombre</p>";
	initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=LAYER_TO_LOAD_;
	istopojson=true;
 } else
if(murl.indexOf('?unidades_geologicas')>0)
	{
	MIN_ZOOM_FOR_DATA_=3; //12
	LAYER_TO_LOAD_='unidades_geologicas';
 	CLICK_TEMPLATE_="<p>sigla: <b>${sigla}</b></p><p>nombre: <b>${nombre}</b></p><p>ambiente: <b>${ambiente}</b></p><p>edad_inf: <b>${edad_inf}</b></p><p>edad_sup: <b>${edad_sup}</b></p><p>litologia: <b>${litologia}</b></p><p>region: <b>${region}</b></p><p>unidades: <b>${unidades}</b></p><p>ruleid: <b>${ruleid}</b></p>";
	initial_coordinates=[-65.26331753001693, -40.721874728411315];
	initial_zoom=MIN_ZOOM_FOR_DATA_;
	istopojson=true;
 } else

	
if(murl.indexOf('?gadm2')>0)
	{
	MIN_ZOOM_FOR_DATA_=3; //12
	LAYER_TO_LOAD_='gadm2';
 	CLICK_TEMPLATE_="<p>shapeName: <b>${shapeName}</b></p><p>shapeGroup: <b>${shapeGroup}</b></p><p>shapeType: <b>${shapeType}</b></p>";
	LABEL='shapeName';
	initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=7;
	istopojson=true;
 }else
if(murl.indexOf('?gadm')>0)
	{
	MIN_ZOOM_FOR_DATA_=10; //12
	LAYER_TO_LOAD_='gadm';
 	CLICK_TEMPLATE_="<p>N1: <b>${NAME_0}</b></p><p>V1:<b>${VARNAME_0}</b></p><p>N2: <b>${NAME_1}</b></p><p>V2:<b>${VARNAME_1}</b> </p>";
	initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=7;
	istopojson=true;
 }else

 


if(murl.indexOf('?secciones')>0){
	MIN_ZOOM_FOR_DATA_=2;
	LAYER_TO_LOAD_='secciones';
	CLICK_TEMPLATE_="<p>CUSEC: <b>${CUSEC}</b><p>CUMUN: <b>${CUMUN}</b><p>CSEC: <b>${CSEC}</b><p>CDIS: <b>${CDIS}</b><p>CMUN: <b>${CMUN}</b><p>CPRO: <b>${CPRO}</b><p>CCA: <b>${CCA}</b><p>CUDIS: <b>${CUDIS}</b><p>CLAU2: <b>${CLAU2}</b><p>NPRO: <b>${NPRO}</b><p>NCA: <b>${NCA}</b><p>CNUT0: <b>${CNUT0}</b><p>CNUT1: <b>${CNUT1}</b><p>CNUT2: <b>${CNUT2}</b><p>CNUT3: <b>${CNUT3}</b><p>NMUN: <b>${NMUN}</b>";
    initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=7;
	istopojson=true;
}else
if(murl.indexOf('?parroquias')>0){
	MIN_ZOOM_FOR_DATA_=3;
	LAYER_TO_LOAD_='parroquias';
	CLICK_TEMPLATE_="<p>NOMBRE: <b>${NOMBRE}</b></p><p>MUN: <b>${MUN}</b></p>";
	LABEL='NOMBRE';
    initial_coordinates=[-5.931243896484375,43.27820513231556];
	initial_zoom=9;
	istopojson=true;
}else
if(murl.indexOf('?edificios_madrid')>0){
	MIN_ZOOM_FOR_DATA_=10;
	LAYER_TO_LOAD_='edificios_madrid';
	CLICK_TEMPLATE_="<p>ETIQUETA: <b>${ETIQUETA}</b></p><p>FECHA_ALTA: <b>${FECHA_ALTA}</b></p>";
    initial_coordinates=[-3.686008,40.47746]; //-3.6754273067835186, 40.41769050313184
	initial_zoom=16;
	istopojson=true;
}else
if(murl.indexOf('?geoboundaries')>0){
	MIN_ZOOM_FOR_DATA_=2;
	LAYER_TO_LOAD_='geoboundaries';
	CLICK_TEMPLATE_="<p>shapeName: <b>${shapeName}</b></p><p>shapeGroup: <b>${shapeGroup}</b></p><p>shapeType: <b>${shapeType}</b></p>";
    initial_coordinates=[-3.6754273067835186, 40.41769050313184];
	initial_zoom=10;
	istopojson=true;
}






 
 let layer_data=[];
 if(LAYER_TO_LOAD_) {
	let geometry_type='Polygon';
	if(LAYER_TO_LOAD_=='rios') geometry_type='Line';
	
	if('curvas,swc,'.indexOf(LAYER_TO_LOAD_+',')>=0) geometry_type='Line';
	if('edificios_madrid,'.indexOf(LAYER_TO_LOAD_+',')>=0) geometry_type='Extrusion';
	//console.log(geometry_type);
	
	layer_data=[
		{name:LAYER_TO_LOAD_,min_zoom:MIN_ZOOM_FOR_DATA_,max_zoom:24,CLICK_TEMPLATE:CLICK_TEMPLATE_,geometry_type:geometry_type,color:DEFAULT_COLOR,istopojson:istopojson,label:LABEL}
	 ];
}
 else
	if(murl.indexOf('?cos_portugal')>0){
		initial_coordinates=[ -8.040983676910402, 39.41974703824895];
		initial_zoom=6;//14;
		
		//initial_zoom=14;
		//initial_coordinates=[-8.064240416448001,  39.41441072688875];

		layer_data=[
					{name:'cos_suelo_portugal',min_zoom:12,max_zoom:24,CLICK_TEMPLATE:"<p>cos25v1_n4: <b>${cos25v1_n4}</b></p><p>cos25v1__1: <b>${cos25v1__1}</b></p><p>Area_ha: <b>${Area_ha}</b></p>",geometry_type:'Polygon',tematico:'cos25v1_n4',istopojson:true}
		];
		istopojson=true;
	}
	else
	if(murl.indexOf('?capas_cuencas')>0) {layer_data=[
			{name:'cauces_5000',min_zoom:7,max_zoom:24,CLICK_TEMPLATE:"<p>Nombre: <b>${NOMBRE}</b></p><p>Tipo: <b>${ID_TIPO}</b></p>",geometry_type:'Line',color:'0000AA'},
			{name:'cuencas',min_zoom:7,max_zoom:24,CLICK_TEMPLATE:"<p>Nombre: <b>${Nom_Rio}</b></p><p>Longitud: <b>${LngTramo_m}</b></p>",geometry_type:'Polygon',color:'AA0000'}
	 ];
	 }else
	if(murl.indexOf('?espa_cuencas')>0)
	{
		initial_coordinates=[-3.686008,40.47746];
		initial_zoom=5.5;
		const LAYER_CHANGE=11
		layer_data=[
			{name:'secciones',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>CUSEC: <b>${CUSEC}</b></p><p>CUMUN: <b>${CUMUN}</b></p><p>CSEC: <b>${CSEC}</b></p><p>CDIS: <b>${CDIS}</b></p><p>CMUN: <b>${CMUN}</b></p><p>CPRO: <b>${CPRO}</b></p><p>CCA: <b>${CCA}</b></p><p>CUDIS: <b>${CUDIS}</b></p><p>CLAU2: <b>${CLAU2}</b></p><p>NPRO: <b>${NPRO}</b></p><p>NCA: <b>${NCA}</b></p><p>CNUT0: <b>${CNUT0}</b></p><p>CNUT1: <b>${CNUT1}</b></p><p>CNUT2: <b>${CNUT2}</b></p><p>CNUT3: <b>${CNUT3}</b></p><p>NMUN: <b>${NMUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
			{name:'cuencas',min_zoom:LAYER_CHANGE,max_zoom:24,CLICK_TEMPLATE:"<p>Cod_Mar: <b>${Cod_Mar}</b></p><p>PfafCuen: <b>${PfafCuen}</b></p><p>PfafRio: <b>${PfafRio}</b></p><p>Cod_Uni: <b>${Cod_Uni}</b></p><p>Nom_Rio: <b>${Nom_Rio}</b></p><p>LngTramo_m: <b>${LngTramo_m}</b></p><p>AreaCTrKm2: <b>${AreaCTrKm2}</b></p><p>Area_Cukm2: <b>${Area_Cukm2}</b></p><p>Perimkm: <b>${Perimkm}</b></p><p>Perimcukm: <b>${Perimcukm}</b></p><p>Cota_Max: <b>${Cota_Max}</b></p><p>Cota_Min: <b>${Cota_Min}</b></p><p>Cota_Med: <b>${Cota_Med}</b></p><p>layer: <b>${layer}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
		]
	 }else
	if(murl.indexOf('?espa2_cuencas')>0)
	{
		initial_coordinates=[-3.686008,40.47746];
		initial_zoom=5.5;
		const LAYER_CHANGE=11
		layer_data=[
			{name:'secciones',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>CUSEC: <b>${CUSEC}</b></p><p>CUMUN: <b>${CUMUN}</b></p><p>CSEC: <b>${CSEC}</b></p><p>CDIS: <b>${CDIS}</b></p><p>CMUN: <b>${CMUN}</b></p><p>CPRO: <b>${CPRO}</b></p><p>CCA: <b>${CCA}</b></p><p>CUDIS: <b>${CUDIS}</b></p><p>CLAU2: <b>${CLAU2}</b></p><p>NPRO: <b>${NPRO}</b></p><p>NCA: <b>${NCA}</b></p><p>CNUT0: <b>${CNUT0}</b></p><p>CNUT1: <b>${CNUT1}</b></p><p>CNUT2: <b>${CNUT2}</b></p><p>CNUT3: <b>${CNUT3}</b></p><p>NMUN: <b>${NMUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
			{name:'cuencas',min_zoom:LAYER_CHANGE,max_zoom:24,CLICK_TEMPLATE:"<p>Cod_Mar: <b>${Cod_Mar}</b></p><p>PfafCuen: <b>${PfafCuen}</b></p><p>PfafRio: <b>${PfafRio}</b></p><p>Cod_Uni: <b>${Cod_Uni}</b></p><p>Nom_Rio: <b>${Nom_Rio}</b></p><p>LngTramo_m: <b>${LngTramo_m}</b></p><p>AreaCTrKm2: <b>${AreaCTrKm2}</b></p><p>Area_Cukm2: <b>${Area_Cukm2}</b></p><p>Perimkm: <b>${Perimkm}</b></p><p>Perimcukm: <b>${Perimcukm}</b></p><p>Cota_Max: <b>${Cota_Max}</b></p><p>Cota_Min: <b>${Cota_Min}</b></p><p>Cota_Med: <b>${Cota_Med}</b></p><p>layer: <b>${layer}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
			{name:'rios',min_zoom:11,max_zoom:25,CLICK_TEMPLATE:"<p>cod_mar: <b>${cod_mar}</b></p><p>PFAFRIO: <b>${PFAFRIO}</b></p><p>COD_UNI: <b>${COD_UNI}</b></p><p>nom_rio: <b>${nom_rio}</b></p><p>Shape_Leng: <b>${Shape_Leng}</b></p><p>color: <b>${color}</b></p><p>Long_Rio_m: <b>${Long_Rio_m}</b></p>",geometry_type:'Line',color:'0000AA',istopojson:false}
		]
	 }else
 	 if(murl.indexOf('?tprustica')>0){
			initial_coordinates=[-5.931243896484375,43.27820513231556];
			initial_zoom=9;
			const LAYER_CHANGE=15
			layer_data=[
				{name:'parroquias',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>NOMBRE: <b>${NOMBRE}</b></p><p>MUN: <b>${MUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
				{name:'rustica',min_zoom:LAYER_CHANGE,max_zoom:24,CLICK_TEMPLATE:"<p>Referencia: <b>${REFCAT}</b></p><p>Area: <b>${AREA}</b></p>",geometry_type:'Polygon',color:'AA0000',istopojson:true}
			]
			istopojson=true;
	 }else
 	 if(murl.indexOf('?siose')>0){
			initial_coordinates=[-5.931243896484375,43.27820513231556];
			initial_zoom=9;
			const LAYER_CHANGE=12
			layer_data=[
				{name:'parroquias',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>NOMBRE: <b>${NOMBRE}</b></p><p>MUN: <b>${MUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
				{name:'siose_asturias',min_zoom:LAYER_CHANGE,max_zoom:24,CLICK_TEMPLATE:"<p>Texto: <b>${TEXTO}</b></p><p>Superf: <b>${SUPERF_HA}</b></p><p>CODIIGE: <b>${CODIIGE}</b></p><p>HILUCS: <b>${HILUCS}</b></p><p>SELLADO: <b>${SELLADO}</b></p><p>FCC: <b>${FCC}</b></p><p>BLOQUE: <b>${CODBLQ}</b></p>",geometry_type:'Polygon',color:'AA0000',istopojson:true}
			]
			istopojson=true;
	 }else
		if(murl.indexOf('?urbanismopa')>0){
			initial_coordinates=[-5.931243896484375,43.27820513231556];
			initial_zoom=9;
			const LAYER_CHANGE=15
			layer_data=[
				{name:'parroquias',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>NOMBRE: <b>${NOMBRE}</b></p><p>MUN: <b>${MUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
				{name:'urbanismopa',min_zoom:LAYER_CHANGE,max_zoom:24,CLICK_TEMPLATE:"",geometry_type:'Polygon',color:'AA0000',istopojson:true}
			]
			istopojson=true;
		}else
		
		if(murl.indexOf('?curbanismopa')>0){
			initial_coordinates=[-5.931243896484375,43.27820513231556];
			initial_zoom=9;
			const LAYER_CHANGE=12
			layer_data=[
				{name:'parroquias',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>NOMBRE: <b>${NOMBRE}</b></p><p>MUN: <b>${MUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
				//{name:'concejos',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>codigo_ine: <b>${codigo_ine}</b></p><p>concejo: <b>${concejo}</b></p><p>conceyu: <b>${conceyu}</b></p><p>shape_Leng: <b>${shape_Leng}</b></p><p>shape_Area: <b>${shape_Area}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
				//{name:'urbanismopa',min_zoom:LAYER_CHANGE,max_zoom:24,CLICK_TEMPLATE:"",geometry_type:'Polygon',color:'AA0000',istopojson:true}
			]
			istopojson=true;
		}else
		
		if(murl.indexOf('?recintos_sigpac')>0){
			initial_coordinates=[-5.931243896484375,43.27820513231556];
			initial_zoom=9;
			const LAYER_CHANGE=15
			layer_data=[
				{name:'parroquias',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>NOMBRE: <b>${NOMBRE}</b></p><p>MUN: <b>${MUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
				{name:'recintos_sigpac',min_zoom:LAYER_CHANGE,max_zoom:24,CLICK_TEMPLATE:"<p>POLIGONO: <b>${POLIGONO}</b></p><p>PARCELA: <b>${PARCELA}</b></p><p>RECINTO: <b>${RECINTO}</b></p><p>PDTE_MEDIA: <b>${PDTE_MEDIA}</b></p><p>REFERENCIA: <b>${REFERENCIA}</b></p><p>USO: <b>${USO}</b></p>",geometry_type:'Polygon',color:'AA0000',istopojson:true}
			]
			istopojson=true;
		}else
		if(murl.indexOf('?mfe')>0){
			initial_coordinates=[-5.931243896484375,43.27820513231556];
			initial_zoom=14;
			const LAYER_CHANGE=11
			layer_data=[
				{name:'secciones',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>CUSEC: <b>${CUSEC}</b></p><p>CUMUN: <b>${CUMUN}</b></p><p>CSEC: <b>${CSEC}</b></p><p>CDIS: <b>${CDIS}</b></p><p>CMUN: <b>${CMUN}</b></p><p>CPRO: <b>${CPRO}</b></p><p>CCA: <b>${CCA}</b></p><p>CUDIS: <b>${CUDIS}</b></p><p>CLAU2: <b>${CLAU2}</b></p><p>NPRO: <b>${NPRO}</b></p><p>NCA: <b>${NCA}</b></p><p>CNUT0: <b>${CNUT0}</b></p><p>CNUT1: <b>${CNUT1}</b></p><p>CNUT2: <b>${CNUT2}</b></p><p>CNUT3: <b>${CNUT3}</b></p><p>NMUN: <b>${NMUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
				{name:'mfe',min_zoom:LAYER_CHANGE,max_zoom:24,CLICK_TEMPLATE:"<p>fid: <b>${fid}</b></p><p>TIPESTR: <b>${TIPESTR}</b></p><p>area: <b>${area}</b></p>",geometry_type:'Polygon',color:'AA0000',istopojson:true}
			];
			istopojson=true;
		}else
		if(murl.indexOf('?mup')>0){
			//initial_coordinates=[-5.931243896484375,43.27820513231556];
			initial_coordinates=[-5.851253047585488,43.3611914622564];
			initial_zoom=8;
			const LAYER_CHANGE=11
			layer_data=[
				//{name:'parroquias',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>NOMBRE: <b>${NOMBRE}</b></p><p>MUN: <b>${MUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
				{name:'concejos',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:
					"<h3>${concejo}</h3><hr></hr><p>conceyu: <b>${conceyu}</b></p><p>Codigo INE: <b>${codigo_ine}</b></p><p>Longitud: <b>${shape_Leng}</b></p><p>Area: <b>${shape_Area}</b></p>"
					,geometry_type:'Polygon',color:'0000AA',istopojson:true},
				
					{name:'ocupaciones',min_zoom:LAYER_CHANGE,max_zoom:24,
					CLICK_TEMPLATE:"<p>OBJECTID: <b>${OBJECTID}</b></p><p>IDOCU: <b>${IDOCU}</b></p><p>DESCRIPTOR: <b>${DESCRIPTOR}</b></p><p>FIABILIDAD: <b>${FIABILIDAD}</b></p><p>FUENTE: <b>${FUENTE}</b></p><p>IDMONT: <b>${IDMONT}</b></p><p>EXPEDIENTE: <b>${EXPEDIENTE}</b></p><p>GRUPO: <b>${GRUPO}</b></p><p>SITUACION: <b>${SITUACION}</b></p><p>TIPO: <b>${TIPO}</b></p><p>TITULAR: <b>${TITULAR}</b></p><p>NOTAS: <b>${NOTAS}</b></p><p>X: <b>${X}</b></p><p>Y: <b>${Y}</b></p><p>ANCHOm: <b>${ANCHOm}</b></p><p>LARGOm: <b>${LARGOm}</b></p><p>perimetro: <b>${perimetro}</b></p><p>SUPERFhas: <b>${SUPERFhas}</b></p><p>idocup: <b>${idocup}</b></p><p>superficie: <b>${superficie}</b></p><p>IDOCU_1: <b>${IDOCU_1}</b></p><p>Seleccion: <b>${Seleccion}</b></p><p>Shape_Leng: <b>${Shape_Leng}</b></p><p>Shape_Area: <b>${Shape_Area}</b></p><p>poligono: <b>${poligono}</b></p><p>parcela: <b>${parcela}</b></p><p>recinto: <b>${recinto}</b></p>"
					,geometry_type:'Polygon',color:'0000AA',istopojson:true},
				
					{name:'montes_mup',min_zoom:LAYER_CHANGE,max_zoom:24,
					CLICK_TEMPLATE:'<h3><b>${NOMBRE}</b></h3><hr></hr><p>ESTADO: <b>${ESTADO}</b></p><p>OBJECTID: <b>${OBJECTID}</b></p><p>NCATALOGO: <b>${NCATALOGO}</b></p><p>CONCEJO: <b>${CONCEJO}</b></p><p>SUPERFICIE: <b>${SUPERFICIE}</b></p><p>PERIMETRO: <b>${PERIMETRO}</b></p><p>SC: <b>${SC}</b></p><p>IDMONT: <b>${IDMONT}</b></p>'+
					'<p>DIFIERE_TO: <b>${DIFIERE_TO}</b></p><p>SHAPE_Leng: <b>${SHAPE_Leng}</b></p><p>SHAPE_Area: <b>${SHAPE_Area}</b></p><p>NNCATALOG: <b>${NNCATALOG}</b></p><p>Declarado_: <b>${Declarado_}</b></p><p>Titular: <b>${Titular}</b></p><p>Pertenenci: <b>${Pertenenci}</b></p>'+
					'<p><a href="${Fotografia}" target="_blank">Foto</a></p>'+
					links_campos('D011_M_P_J, D012_P, D020_B_I, D030_I_J, D041_I_C_F, D042_A_C_F, D051_A_A, D052_L_T, D061_I_I_O, D062_A_I_I, D070_B_V_P, D081_I_T_R, D082_I_J_R, D090_I_P_J, D101_R_A_D, D102_B_R, D111_I_F_P, D112_I_F_P, D113_I_F_P, D121_M_G, D122_R_G, D131_I_T_R, D132_I_J_R, D140_I_P_J, D151_R_A_D, D152_B_R2, D000_OTROS, D123_CPG, D160_MEP, D170_AD')

					/*
					'<hr></hr>'+
					'<p><a hef="${D011_M_P_J}">D011_M_P_J</a></p>'+
					'<p><a hef="${D012_P}">D012_P</a></p>'+
					'<p><a hef="${D012_P}">D020_B_I</a></p>'+
					'<p><a hef="${D030_I_J}">D030_I_J</a></p>'+
					'<p><a hef="${D041_I_C_F}">D041_I_C_F</a></p>'+
					'<p><a hef="${D042_A_C_F}">D042_A_C_F</a></p>'
					*/
					//{D051_A_A}</b></p><p>D052_L_T: <b>${D052_L_T}</b></p><p>D061_I_I_O: <b>${D061_I_I_O}</b></p><p>D062_A_I_I: <b>${D062_A_I_I}</b></p><p>D070_B_V_P: <b>${D070_B_V_P}</b></p><p>D081_I_T_R: <b>${D081_I_T_R}</b></p><p>D082_I_J_R: <b>${D082_I_J_R}</b></p><p>D090_I_P_J: <b>${D090_I_P_J}</b></p><p>D101_R_A_D: <b>${D101_R_A_D}</b></p><p>D102_B_R: <b>${D102_B_R}</b></p><p>D111_I_F_P: <b>${D111_I_F_P}</b></p><p>D112_I_F_P: <b>${D112_I_F_P}</b></p><p>D113_I_F_P: <b>${D113_I_F_P}</b></p><p>D121_M_G: <b>${D121_M_G}</b></p><p>D122_R_G: <b>${D122_R_G}</b></p><p>D131_I_T_R: <b>${D131_I_T_R}</b></p><p>D132_I_J_R: <b>${D132_I_J_R}</b></p><p>D140_I_P_J: <b>${D140_I_P_J}</b></p><p>D151_R_A_D: <b>${D151_R_A_D}</b></p><p>D152_B_R2: <b>${D152_B_R2}</b></p><p>D000_OTROS: <b>${D000_OTROS}</b></p><p>D123_CPG: <b>${D123_CPG}</b></p><p>D160_MEP: <b>${D160_MEP}</b></p><p>D170_AD: <b>${D170_AD}</b></p>
					,geometry_type:'Polygon',color:'AA0000',istopojson:true}
			];
			istopojson=true;
		}else

			

		if(murl.indexOf('?recintos_mup')>0){
			//initial_coordinates=[-5.931243896484375,43.27820513231556];
			initial_coordinates=[-5.851253047585488,43.3611914622564];
			initial_zoom=8;
			const LAYER_CHANGE=11
			layer_data=[
				{name:'parroquias',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>NOMBRE: <b>${NOMBRE}</b></p><p>MUN: <b>${MUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
				{name:'mup',min_zoom:LAYER_CHANGE,max_zoom:24,CLICK_TEMPLATE:"<p>IDMONT: <b>${IDMONT}</b></p><p>IDDSAM: <b>${IDDSAM}</b></p><p>NCATALOGO: <b>${NCATALOGO}</b></p><p>FUENTE: <b>${FUENTE}</b></p><p>FIABILIDAD: <b>${FIABILIDAD}</b></p><p>NOTAS: <b>${NOTAS}</b></p><p>TIPO: <b>${TIPO}</b></p><p>NRECINTO: <b>${NRECINTO}</b></p><p>PERIMETRO: <b>${PERIMETRO}</b></p><p>SUPERFICIE: <b>${SUPERFICIE}</b></p><p>SUP_B: <b>${SUP_B}</b></p><p>SUP_B_FUEN: <b>${SUP_B_FUEN}</b></p><p>ESTADO: <b>${ESTADO}</b></p><p>CONCEJO: <b>${CONCEJO}</b></p><p>NNCATALOGO: <b>${NNCATALOGO}</b></p><p>SHAPE_LENG: <b>${SHAPE_LENG}</b></p><p>SC: <b>${SC}</b></p><p>NOMBRE: <b>${NOMBRE}</b></p><p>MapTips: <b>${MapTips}</b></p><p>SUPERFIC_1: <b>${SUPERFIC_1}</b></p><p>SHAPE_Le_1: <b>${SHAPE_Le_1}</b></p><p>SHAPE_Area: <b>${SHAPE_Area}</b></p><p>Pertenenci: <b>${Pertenenci}</b></p>",geometry_type:'Polygon',color:'AA0000',istopojson:true}
			];
			istopojson=true;
		}else
		{
			//por defecto corine
			initial_coordinates=[-3.686008,40.47746];
			initial_zoom=6;
			const LAYER_CHANGE=10
			layer_data=[
				{name:'secciones',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>CUSEC: <b>${CUSEC}</b></p><p>CUMUN: <b>${CUMUN}</b></p><p>CSEC: <b>${CSEC}</b></p><p>CDIS: <b>${CDIS}</b></p><p>CMUN: <b>${CMUN}</b></p><p>CPRO: <b>${CPRO}</b></p><p>CCA: <b>${CCA}</b></p><p>CUDIS: <b>${CUDIS}</b></p><p>CLAU2: <b>${CLAU2}</b></p><p>NPRO: <b>${NPRO}</b></p><p>NCA: <b>${NCA}</b></p><p>CNUT0: <b>${CNUT0}</b></p><p>CNUT1: <b>${CNUT1}</b></p><p>CNUT2: <b>${CNUT2}</b></p><p>CNUT3: <b>${CNUT3}</b></p><p>NMUN: <b>${NMUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
				{name:'corine',min_zoom:LAYER_CHANGE,max_zoom:24,CLICK_TEMPLATE:"<p>Codigo: <b>${CODE_18}</b></p><p>Area: <b>${AREA_HA}</b>",geometry_type:'Polygon',color:'AA0000',istopojson:true}
			]
			istopojson=true;
		}
		
		/* corine parroquias
		{
		initial_coordinates=[-5.931243896484375,43.27820513231556];
		initial_zoom=9;
		const LAYER_CHANGE=11
		layer_data=[
				{name:'parroquias',min_zoom:3,max_zoom:LAYER_CHANGE,CLICK_TEMPLATE:"<p>NOMBRE: <b>${NOMBRE}</b></p><p>MUN: <b>${MUN}</b></p>",geometry_type:'Polygon',color:'0000AA',istopojson:true},
			{name:'corine',min_zoom:LAYER_CHANGE,max_zoom:24,CLICK_TEMPLATE:"<p>Codigo: <b>${CODE_18}</b></p><p>Area: <b>${AREA_HA}</b>",geometry_type:'Polygon',color:'AA0000',istopojson:true}
		];


	 }*/


clean_when_zoom_out=(layer_data.length>1);


function wms_sitpa(name,service_name, layers){
	const  n=layers.split(',').length;
	const  styles=','.repeat(n-1);
	const val='https://sig.asturias.es/servicios/services/'+service_name+'/MapServer/WMSServer?SERVICE=WMS&REQUEST=GetMap&version=1.1.1&layers='+encodeURI(layers)+'&styles='+styles+'&format=image%2Fpng&transparent=true&info_format=text%2Fhtml&tiled=true&srs=EPSG:3857&bbox={bbox-epsg-3857}&width=256&height=256';
	return ['sitpa_'+name,val,'Principado de Asturias'];
}

let base_layers=[
	['ocupacion_suelo','https://servicios.idee.es/wmts/ocupacion-suelo?layer=LC.LandCoverSurfaces&style=LC.LandCoverSurfaces.Default&tilematrixset=EPSG:3857&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image%2Fpng&TileMatrix={z}&TileCol={x}&TileRow={y}','idee.es'],
	['osm','https://tile.openstreetmap.org/{z}/{x}/{y}.png','&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'],
	['carto','https://cartodb-basemaps-{s}.global.ssl.fastly.net/light_all/{z}/{x}/{y}.png','carto'],
	['carto_light','https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png','&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'],
	['arcgis','https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}','ESRI'],
	['arcgis2','https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}','ESRI'],
	['tnspnoa','https://tms-pnoa-ma.idee.es/1.0.0/pnoa-ma/{z}/{x}/{-y}.jpeg','© Instituto Geográfico Nacional (IGN) - PNOA'],
	['ignbase','https://tms-ign-base.idee.es/1.0.0/IGNBaseTodo/{z}/{x}/{-y}.jpeg','ign'],
	['bing','https://ecn.t3.tiles.virtualearth.net/tiles/a{q}.jpeg?g=0&dir=dir_n','Microsoft Bing'],
	['sigpac','https://sigpac-hubcloud.es/wms?SERVICE=WMS&REQUEST=GetMap&version=1.1.1&layers=AU.Sigpac:recinto&styles=recinto&format=image%2Fpng&transparent=true&info_format=text%2Fhtml&tiled=false&srs=EPSG:3857&bbox={bbox-epsg-3857}&width=256&height=256','SIGPAC'],
	wms_sitpa('clases_agrologicas','ClasesAgrologicas','Clases_Agrológicas12197'),
	wms_sitpa('tematicos','CartografiaTematicaAmbiental','Unidades_Litologicas28322,Áreas_de_Roquedo64831,Unidades_Vegetacion35687,Formaciones_Superficiales12416'),
	wms_sitpa('riesgos_naturales','RiesgosNaturales','Desprendimientos_de_Rocas65049,Grandes_Movimientos_en_Masa24298,Incendios_Forestales50465,Deslizamientos_Superficiales26689,Aludes_de_nieve4167'),
	//['pnoa-ma','https://www.ign.es/wmts/pnoa-ma?request=GetCapabilities&service=WMTSlayer=OI.OrthoimageCoverage&style=default&tilematrixset=EPSG:3857&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image%2Fjpeg&TileMatrix={z}&TileCol={x}&TileRow={y}','ign'],
	['vacio','','']
];



let base_layer="https://www.ign.es/wmts/pnoa-ma?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=OI.OrthoimageCoverage&STYLE=default&TILEMATRIXSET=EPSG:3857&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg";
let baselayer_attribution='© Instituto Geografico Nacional';
for(let l of base_layers){
	if(document.location.href.toLowerCase().indexOf('base=' + l[0])>0) {
		base_layer=l[1];
		if(l[2]) baselayer_attribution=l[2];
	}
}



const ADD_DEBUG=true;
if(ADD_DEBUG){
	
	window.onerror = function(msg, url, line, col, error) {
		alert(
			'Error: ' + msg +
			'\nURL: ' + url +
			'\nLínea: ' + line +
			'\nColumna: ' + col
		);
	};

	window.addEventListener('unhandledrejection', function(event) {
		console.log(event.reason);
	});


}