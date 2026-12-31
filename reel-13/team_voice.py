"""Lifts the "doctors, nurses, lab techs, pharmacists" voice line out of the edited 39 s reel: drops the bass and drums,
then subtracts the steady part of the old music. python3 team_voice.py <edited mp4> -> audio/vo_team.wav"""
import sys,subprocess,numpy as np
from scipy.signal import stft,istft,butter,sosfiltfilt
from scipy.ndimage import median_filter,gaussian_filter
from scipy.io import wavfile
SR=48000; A,B=23.25,27.45
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(A-1),'-i',sys.argv[1],'-t',str(B-A+2),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
f,t,Z=stft(x,SR,nperseg=2048,noverlap=1536); M=np.abs(Z)
bed=np.percentile(M,22,axis=1)[:,None]                    # sustained pads and leads
steady=median_filter(M,size=(1,61))                       # tones held longer than speech holds them
N=np.maximum(bed*1.6,np.minimum(steady,M)*.75)
G=np.clip(1-(N/np.maximum(M,1e-9))**2,np.where((f>380)&(f<760),.20,.04)[:,None],1); G=gaussian_filter(G,(1,.8))
G[(f<130)]=0
_,y=istft(Z*G,SR,nperseg=2048,noverlap=1536); y=sosfiltfilt(butter(4,140,'high',fs=SR,output='sos'),y)[SR:SR+int((B-A)*SR)]
band=sosfiltfilt(butter(3,[300,3400],'band',fs=SR,output='sos'),y); e=np.sqrt(np.convolve(band**2,np.ones(2400)/2400,'same')); th=e.max()*.10
g=np.convolve((e>th).astype(float),np.ones(4800)/4800,'same'); y*=.06+.94*np.clip(g*1.6,0,1)
k=int(.03*SR); y[:k]*=np.linspace(0,1,k); y[-k:]*=np.linspace(1,0,k)
wavfile.write('audio/vo_team.wav',SR,(y/np.abs(y).max()*.9).astype(np.float32))
print('level by 0.2 s',[int(20*np.log10(e[i:i+9600].mean()/e.max()+1e-5)) for i in range(0,len(e),9600)])
