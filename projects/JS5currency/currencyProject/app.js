document.addEventListener('DOMContentLoaded', () => {
    const amount=document.getElementById('amount'),from=document.getElementById('from-currency'),to=document.getElementById('to-currency'),convert=document.getElementById('convert'),result=document.getElementById('result');
    result.setAttribute('role','status');
    amount.min='0';amount.step='any';
    let rates=null, updated='';
    const attribution=document.createElement('p');
    attribution.style.cssText='font-size:.8rem;text-align:center;margin-top:1rem';
    const source=document.createElement('a');source.href='https://www.exchangerate-api.com';source.textContent='Rates by ExchangeRate-API';source.target='_blank';source.rel='noopener noreferrer';attribution.append(source);result.after(attribution);
    async function load(){
        convert.disabled=true;result.textContent='Loading currency rates…';
        try{
            const response=await fetch('https://open.er-api.com/v6/latest/USD');
            if(!response.ok)throw Error('Rate source unavailable');
            const data=await response.json();if(data.result!=='success'||!data.rates)throw Error('Invalid data');
            rates=data.rates;updated=new Date(data.time_last_update_unix*1000).toLocaleDateString();
            const codes=Object.keys(rates).sort();
            [from,to].forEach(select=>select.replaceChildren(...codes.map(code=>new Option(code,code))));
            from.value='USD';to.value=codes.includes('ILS')?'ILS':'EUR';
            result.textContent='Choose currencies and enter an amount.';convert.disabled=false;
        }catch{result.textContent='Could not load daily exchange rates. Check your connection and try again.';convert.disabled=false;}
    }
    convert.addEventListener('click',()=>{
        if(!rates){load();return;}
        const value=Number(amount.value);
        if(!amount.value.trim()||!Number.isFinite(value)||value<0){result.textContent='Enter a valid non-negative amount.';return;}
        const converted=value/rates[from.value]*rates[to.value];
        result.textContent=converted.toLocaleString(undefined,{maximumFractionDigits:2,minimumFractionDigits:2})+' '+to.value+' · Indicative daily rate ('+updated+')';
    });
    load();
});
