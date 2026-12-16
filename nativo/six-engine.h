// Host-only battle API for test-six.c. One active per side, minimum roll estimates.
typedef struct {int id,t,hp,v,stage,drop,last,m[4],seen[4],power[4];} Mon;
static Mon team[18],*us,*them;
static u32 roll,turn;
static int simRemix;
static int types[1100],chart[18][18];
static int dmg(Mon *x,Mon *y,int m){
    if(!m||m==14||m==45)return 0;
    int e=chart[types[m]][y->t];
    if(!e)return 0;
    int p=30;
    for(int k=0;k<4;k++)if(x->m[k]==m)p=x->power[k];
    return p*(1+x->stage)*(1<<e)/8*2/(2+x->drop);
}
static int peak(Mon *x,Mon *y,int seen){
    int best=0;
    for(int k=0;k<3;k++)if(!seen||x->seen[k]||(!k&&!simRemix)){
        int d=dmg(x,y,x->m[k]);if(d>best)best=d;
    }
    return best;
}
static int list(u8 *out){
    int n=0;
    for(int i=12;i<18;i++)if(team[i].hp&&team+i!=us)out[n++]=i-12;
    return n;
}
#define M(x) ((Mon*)(x))
#define F(x,t,...) sim##x
#define sim0x21bb1b4(x,k) ((u32)((k)==13?M(x)->hp:(k)==12?M(x)->v:(k)==14?100:0))
#define sim0x2021280(m,k) ((k)==0?types[m]:(k)==2?((m)!=14&&(m)!=45):(k)==3?((m)==98?40:(m)==14?0:80):(k)==4?100:(k)==6?((m)==98):(k)==27?((m)==14?7:0):0)
#define sim0x21bacc0(x,i) M(x)->m[i]
#define sim0x21bad84(x,i) 10
#define sim0x21bbfa8(x) M(x)->last
#define sim0x21bac40(x) M(x)->id
#define sim0x21bd1b0(t,p) chart[t][p]
#define sim0x21baffc(x) M(x)->t
#define sim0x21abe10(...) 0
#define sim0x21ab954(f,x,y,m,r,q) dmg(team+(x),team+(y),m)
#define sim0x21bac44(x) (M(x)->id+1)
#define sim0x21bbfb0(x) types[M(x)->last]
#define sim0x21bbfc4(x) 0
#define sim0x21819fc(...) NULL
#define sim0x21e04ec(...) 0
static u32 currentTurn(void){return turn;}
#define sim0x21abc78(...) currentTurn()
#define sim0x21bb340(...) 0
#define sim0x21bbaa8(...) 0
#define sim0x21bbac4(...) 0
#define sim0x21bc1ac(...) 0
#define sim0x21bbf40(...) 0
#define sim0x2026bf4(...) 0
#define sim0x21bace0(...) 0
#define sim0x21d59b0(...) 0
#define sim0x21bafa8(x,t1,t2) (*(t1)=*(t2)=M(x)->t)
#define sim0x219bed4(...) 1
#define sim0x21b5514(...) 0
#define sim0x219e158(...) NULL
#define sim0x219bd80(...) 0
#define sim0x219c5f8(...) 0
#define sim0x21b4a24(x,y,z) memset(z,1,4)
#define sim0x219d188(...) NULL
// This native predicate tests *type*, not damage. Retain it when
// evaluating historical versions, even for a weak super-effective move.
static int hasCoverage(Mon *x,Mon *y,int threshold){
    for(int k=0;k<3;k++)if(chart[types[x->m[k]]][y->t]>=threshold)return 1;
    return 0;
}
#define sim0x21b5880(x,y,z,q) hasCoverage(y,z,q)
#define sim0x21b5bec(x,y) list(y)
#define sim0x21b4dc4(...) 0
#define sim0x219d4f4(x,y) (team+12+(y))
#define sim0x21b5c4c(...) ((void)0)
#define simgentle(x) abort()

#define sim0x21ab834(flow,id) (team+(id))
