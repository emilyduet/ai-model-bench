"""台電住宅用非時間電價（114 年 10 月 1 日起實施，115 年 12 月 16 日審議會決議不調整）。兩個月抄表一次，各段度數加倍。EmilyDuet，CC BY-NC 4.0"""
LIM=[120,330,500,700,1000]; WIN=[1.78,2.26,3.13,4.24,5.27,7.03]; SUM=[1.78,2.55,3.80,5.14,6.44,8.86]
def bill(u,months=2,rate=WIN):
    t=0; lo=0
    for l,p in zip([x*months for x in LIM]+[10**9],rate):
        if u>lo: t+=(min(u,l)-lo)*p
        lo=l
    return round(t,2)
def tier(u,months=2): return sum(u>x*months for x in LIM)
def extra(base,kwh,months=2,rate=WIN): return round(bill(base+kwh,months,rate)-bill(base,months,rate),2)
def kwh(w,h,d): return round(w*h*d/1000,3)
if __name__=='__main__':
    print(bill(240),240*1.78,bill(660),240*1.78+420*2.26,bill(2400)); print([round(extra(b,kwh(1200,8,60))/60,1) for b in (150,300,600,900,1200,1500,2000)])
