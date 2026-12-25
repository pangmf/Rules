// 岁时黄历 · Scripting 版（由 Egern 小组件移植）
// 参数（小组件参数栏填写，空格分隔）：
//   astro / week            顶部角标：星座 / 周次（默认 astro）
//   tw=2026-09-01           教学周开始日期（星座模式附带教学周）
//   classic                 经典纯色背景（默认 liquid 玻璃近似）
import { HStack, Image, Spacer, Text, VStack, Widget } from 'scripting'

const INFO=[0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0,0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6,0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x05ac0,0x0ab60,0x096d5,0x092e0,0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0,0x04afb,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,0x14b63,0x09370,0x049f8,0x04970,0x064b0,0x168a6,0x0ea50,0x06b20,0x1a6c4,0x0aae0,0x092e0,0x0d2e3,0x0c960,0x0d557,0x0d4a0,0x0da50,0x05d55,0x056a0,0x0a6d0,0x055d4,0x052d0,0x0a9b8,0x0a950,0x0b4a0,0x0b6a6,0x0ad50,0x055a0,0x0aba4,0x0a5b0,0x052b0,0x0b273,0x06930,0x07337,0x06aa0,0x0ad50,0x14b55,0x04b60,0x0a570,0x054e4,0x0d160,0x0e968,0x0d520,0x0daa0,0x16aa6,0x056d0,0x04ae0,0x0a9d4,0x0a2d0,0x0d150,0x0f252,0x0d520]
const TERMS=['小寒','大寒','立春','雨水','惊蛰','春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至']
const TERM_MIN=[0,21208,42467,63836,85337,107014,128867,150921,173149,195551,218072,240693,263343,285989,308563,331033,353350,375494,397447,419210,440795,462224,483532,504758]
const termDay=(y:number,n:number)=>new Date(31556925974.7*(y-1900)+TERM_MIN[n-1]*60000+Date.UTC(1900,0,6,2,5)).getUTCDate()
function lunar(y:number,m:number,d:number){
  let offset=Math.round((Date.UTC(y,m-1,d)-Date.UTC(1900,0,31))/86400000)
  let i=1900,temp=0
  for(;i<2101&&offset>0;i++){temp=348;for(let j=0x8000;j>0x8;j>>=1)temp+=(INFO[i-1900]&j)?1:0;temp+=(INFO[i-1900]&0xf)?((INFO[i-1900]&0x10000)?30:29):0;offset-=temp}
  if(offset<0){offset+=temp;i--}
  const lYear=i,leap=INFO[lYear-1900]&0xf
  let isLeap=false
  for(i=1;i<13&&offset>0;i++){
    if(leap>0&&i===leap+1&&!isLeap){--i;isLeap=true;temp=(INFO[lYear-1900]&0x10000)?30:29}
    else temp=(INFO[lYear-1900]&(0x10000>>i))?30:29
    if(isLeap&&i===leap+1)isLeap=false
    offset-=temp
  }
  if(offset===0&&leap>0&&i===leap+1)isLeap=!isLeap?true:(isLeap=false,--i,false)
  if(offset<0){offset+=temp;i--}
  const lD=offset+1
  const cnMonth=(isLeap?'闰':'')+'正二三四五六七八九十冬腊'[i-1]+'月'
  const cnDay=lD===10?'初十':lD===20?'二十':lD===30?'三十':['初','十','廿','卅'][Math.floor(lD/10)]+['日','一','二','三','四','五','六','七','八','九','十'][lD%10]
  const gz='甲乙丙丁戊己庚辛壬癸'[(lYear-4)%10]+'子丑寅卯辰巳午未申酉戌亥'[(lYear-4)%12]
  const ani='鼠牛虎兔龙蛇马羊猴鸡狗猪'[(lYear-4)%12]
  const term=d===termDay(y,m*2-1)?TERMS[m*2-2]:d===termDay(y,m*2)?TERMS[m*2-1]:''
  const astro='摩羯水瓶双鱼白羊金牛双子巨蟹狮子处女天秤天蝎射手摩羯'.substr(m*2-(d<[20,19,21,21,21,22,23,23,23,23,22,22][m-1]?2:0),2)+'座'
  return{gz,ani,cn:cnMonth+cnDay,term,astro}
}

const P=(n:number)=>String(n).padStart(2,'0')
async function loadData(){
  const param=String(Widget.parameter||'')
  const mode=/week|周次/.test(param)?'week':'astro'
  const classic=/classic/.test(param)
  const twMatch=param.match(/tw=(\d{4}-\d{2}-\d{2})/)
  const now=new Date(Date.now()+(new Date().getTimezoneOffset()+480)*60000)
  const Y=now.getFullYear(),M=now.getMonth()+1,D=now.getDate()
  const obj=lunar(Y,M,D)
  const shichen='子丑寅卯辰巳午未申酉戌亥'[Math.floor((now.getHours()+1)%24/2)]+'时'
  let api:any={}
  try{
    const resp=await fetch(`https://raw.githubusercontent.com/zqzess/openApiData/main/calendar_new/${Y}/${Y}${P(M)}.json`)
    const json=await resp.json()
    const pats=[`${Y}-${P(M)}-${P(D)}`,`${Y}-${M}-${D}`,`${Y}/${P(M)}/${P(D)}`,`${Y}/${M}/${D}`,`${Y}${P(M)}${P(D)}`]
    const find=(data:any):any=>{
      if(!data||typeof data!=='object')return null
      for(const k in data){const v=data[k];if(!v)continue
        if(pats.some(p=>String(k).includes(p)))return v
        if(typeof v==='object'){
          const ds=String(v.date||v.day||v.gregorian||v.oDate||'')
          if(pats.some(p=>ds.includes(p)))return v
          if(v.day==D&&(v.month==M||(!v.month&&!v.year)))return v
          const r=find(v);if(r)return r}}
      return null}
    api=find(json)||{}
  }catch(_){}
  const get=(...ks:string[])=>{for(const k of ks)if(api[k]!=null&&api[k]!=='')return String(api[k]);return ''}
  const yi=get('yi','Yi','suit','appropriate').replace(/[.。]/g,' ').trim()
  const ji=get('ji','Ji','avoid','taboo').replace(/[.。]/g,' ').trim()
  let chong=get('chongsha','ChongSha','chong')
  if(!chong||chong==='无'){
    const cycle=(Math.round((Date.UTC(Y,M-1,D)-Date.UTC(1900,0,31))/86400000)+40)%60
    chong=`冲${'鼠牛虎兔龙蛇马羊猴鸡狗猪'[(cycle%12+6)%12]}(${'甲乙丙丁戊己庚辛壬癸'[(cycle+6)%10]}${'子丑寅卯辰巳午未申酉戌亥'[(cycle+6)%12]})煞${'南东北西'[cycle%12%4]}`
  }
  const stars='⭐'.repeat(parseInt(get('score','Score','pingfen','star'))||4)
  const today=new Date(Y,M-1,D).getTime()
  const upcoming:string[]=[]
  for(const yo of[-1,0,1])for(let i=1;i<=24;i++){
    const diff=Math.round((new Date(Y+yo,Math.floor((i-1)/2),termDay(Y+yo,i)).getTime()-today)/86400000)
    if(diff>0)upcoming.push(`${TERMS[i-1]} ${diff}天`)}
  upcoming.sort((a,b)=>parseInt(a.split(' ')[1])-parseInt(b.split(' ')[1]))
  let badge=obj.astro
  if(mode==='week'){
    const d=new Date(Date.UTC(Y,M-1,D));const dn=d.getUTCDay()||7
    d.setUTCDate(d.getUTCDate()+4-dn)
    const week=Math.ceil(((d.getTime()-new Date(Date.UTC(d.getUTCFullYear(),0,1)).getTime())/86400000+1)/7)
    const doy=Math.round((today-new Date(Y,0,0).getTime())/86400000)
    badge=`本年第${week}周 · 第${doy}天`
  }else if(twMatch){
    const start=new Date(twMatch[1].replace(/-/g,'/'))
    const diff=Math.floor((today-new Date(start.getFullYear(),start.getMonth(),start.getDate()).getTime())/86400000)
    badge+=diff>=0?` · 教学第${Math.floor(diff/7)+1}周`:' · 未开学'
  }
  return{Y,M,D,week:'日一二三四五六'[now.getDay()],obj,shichen,yi,ji,chong,stars,terms:upcoming.slice(0,6),badge,classic}
}
const C={
  main:{light:'#1C1C1E',dark:'#FFFFFF'},
  sub:{light:'#3C3C40',dark:'#E8E8ED'},
  muted:{light:'#74747A',dark:'#A6A6AD'},
  gold:{light:'#9A6B12',dark:'#E3B557'},
  yi:{light:'#2E8045',dark:'#32D74B'},
  ji:{light:'#CA3B32',dark:'#FF453A'},
  term:{light:'#628C7B',dark:'#73A491'},
}
function Row(props:{icon:string,label:string,text:string,color:any,bg:string,large:boolean}){
  const inner=(
    <HStack spacing={4}>
      <Image systemName={props.icon} foregroundStyle={props.color} frame={{width:14,height:14}} />
      <Text font={props.large?'subheadline':'footnote'} foregroundStyle={props.color}>{props.label}</Text>
      <Text font={props.large?'subheadline':'footnote'} foregroundStyle={C.sub}>{props.text}</Text>
      <Spacer />
    </HStack>
  )
  if(!props.large)return inner
  return <VStack padding={8} background={{style:props.bg,shape:{type:'rect',cornerRadius:14}}}>{inner}</VStack>
}
function View(d:any){
  const family=String(Widget.family||'systemMedium')
  const isSmall=family.includes('Small')
  const isLarge=family.includes('Large')
  const panelBg=d.classic?{light:'#F2F2F7',dark:'#000000'}:{light:'rgba(255,255,255,0.38)',dark:'rgba(26,28,36,0.46)'}
  const lunarLine=`${d.obj.gz}(${d.obj.ani})年 ${d.obj.cn} ${d.shichen}${d.obj.term?' · 今日'+d.obj.term:''}`
  if(isSmall){
    return(
      <VStack spacing={5} padding={11} background={panelBg}>
        <HStack spacing={5}>
          <Text font="largeTitle" foregroundStyle={C.main}>{String(d.D)}</Text>
          <VStack spacing={0}>
            <Text font="caption" foregroundStyle={C.muted}>{d.M}月</Text>
            <Text font="caption" foregroundStyle={C.muted}>周{d.week}</Text>
          </VStack>
          <Spacer />
          <Text font="caption2" foregroundStyle={C.gold}>{d.badge}</Text>
        </HStack>
        <Text font="caption" foregroundStyle={C.gold}>{lunarLine}</Text>
        {d.yi?<Text font="caption" foregroundStyle={C.sub}>宜 {d.yi.replace(/\s+/g,' ')}</Text>:null}
        {d.ji?<Text font="caption" foregroundStyle={C.sub}>忌 {d.ji.replace(/\s+/g,' ')}</Text>:null}
        <Text font="caption2" foregroundStyle={C.muted}>{d.chong}</Text>
        <Text font="caption2" foregroundStyle={C.term}>{d.terms[0]||''}</Text>
        <Spacer />
      </VStack>
    )
  }
  return(
    <VStack spacing={isLarge?7:5} padding={isLarge?13:10} background={panelBg}>
      <HStack spacing={5}>
        <Image systemName="calendar" foregroundStyle={C.main} frame={{width:16,height:16}} />
        <Text font={isLarge?'headline':'subheadline'} foregroundStyle={C.main}>{d.Y}年{d.M}月{d.D}日 星期{d.week}</Text>
        <Spacer />
        <Text font="caption" foregroundStyle={C.gold}>{d.badge}</Text>
      </HStack>
      <Text font={isLarge?'subheadline':'footnote'} foregroundStyle={C.gold}>{lunarLine}</Text>
      {d.yi?<Row icon="checkmark.circle.fill" label="宜" text={d.yi.replace(/\s+/g,' ')} color={C.yi} bg="rgba(50,215,75,0.12)" large={isLarge} />:null}
      {d.ji?<Row icon="xmark.circle.fill" label="忌" text={d.ji.replace(/\s+/g,' ')} color={C.ji} bg="rgba(255,69,58,0.12)" large={isLarge} />:null}
      <Row icon="shield.lefthalf.filled" label="冲煞" text={`${d.chong} | 运势 ${d.stars}`} color={C.gold} bg="rgba(227,181,87,0.12)" large={isLarge} />
      <Row icon="leaf.arrow.circlepath" label="节气" text={d.terms.slice(0,isLarge?6:4).join('，')} color={C.term} bg="rgba(115,164,145,0.12)" large={isLarge} />
      <Spacer />
    </VStack>
  )
}
async function main(){
  const data=await loadData()
  Widget.present(<View {...data} />)
}
main()
