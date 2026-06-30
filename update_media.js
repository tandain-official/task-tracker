const fs = require('fs');
let content = fs.readFileSync('src/pages/TicketDetail.jsx', 'utf8');

const mockEvidenceDef = `
const mockEvidence = [
  { id: 'v1', type: 'video', url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=400', desc: 'Video 1' },
  { id: 'i2', type: 'image', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1080&h=1920&fit=crop', thumb: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1080&h=1920&fit=crop', desc: 'Screenshot 1 (9:16)' },
  { id: 'i3', type: 'image', url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=400', desc: 'Screenshot 2' },
  { id: 'v4', type: 'video', url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=400', desc: 'Video 2' },
  { id: 'i5', type: 'image', url: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&q=80&w=400', desc: 'Screenshot 3' },
  { id: 'i6', type: 'image', url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=400', desc: 'Screenshot 4' },
  { id: 'v7', type: 'video', url: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=400', desc: 'Video 3' },
  { id: 'i8', type: 'image', url: 'https://images.unsplash.com/photo-1537432376149-e84978a29568?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1537432376149-e84978a29568?auto=format&fit=crop&q=80&w=400', desc: 'Screenshot 5', width: '160px', height: '110px' },
  { id: 'i9', type: 'image', url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=400', desc: 'Screenshot 6', width: '160px', height: '110px' },
  { id: 'v10', type: 'video', url: 'https://images.unsplash.com/photo-1550439062-609e1531270e?auto=format&fit=crop&q=80&w=1200', thumb: 'https://images.unsplash.com/photo-1550439062-609e1531270e?auto=format&fit=crop&q=80&w=400', desc: 'Video 4', width: '160px', height: '110px' }
];
`;

content = content.replace("export default function TicketDetail() {", mockEvidenceDef + "\nexport default function TicketDetail() {");

content = content.replace("const [activeMediaModal, setActiveMediaModal] = useState(null);", "const [activeMediaIndex, setActiveMediaIndex] = useState(null);");

const renderEvidenceRegex = /\{uploadedMedia\.map\([^]*?\{\/\* Video 1 \*\/\}.*?\{\/\* Video 10 \*\/\}\n[ ]*<div.*?<\/div>/s;

const newRenderEvidence = `
                    {(() => {
                      const allEvidence = [...uploadedMedia, ...mockEvidence];
                      return allEvidence.map((media, index) => (
                        <div key={media.id} className={media.type === 'video' ? 'video-container' : ''} style={{cursor: 'pointer', width: media.width || '200px', height: media.height || '135px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0, position: 'relative'}} onClick={() => setActiveMediaIndex(index)}>
                          {media.type === 'video' ? (
                            <>
                              <video src={media.thumb || media.url} style={{width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#000'}} />
                              <button className="play-button" style={{padding: '4px', position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)'}}><Play fill="currentColor" size={16} /></button>
                            </>
                          ) : (
                            <img src={media.thumb || media.url} alt={media.desc || media.description} style={{width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#000'}} />
                          )}
                        </div>
                      ));
                    })()}
`;

content = content.replace(renderEvidenceRegex, newRenderEvidence.trim());

// Now replace the modal
const oldModalRegex = /\{activeMediaModal && \(\s*<div style=\{\{[\s\S]*?setActiveMediaModal\(null\)\}>\s*<button[\s\S]*?<\/button>\s*<div[\s\S]*?onClick=\{\(e\) => e.stopPropagation\(\)\}>\s*\{activeMediaModal.type === 'video' \? \([\s\S]*?\) : \([\s\S]*?\)\}\s*<\/div>\s*<\/div>\s*\)\}/s;

const newModal = `
      {activeMediaIndex !== null && (() => {
        const allEvidence = [...uploadedMedia, ...mockEvidence];
        const activeMediaModal = allEvidence[activeMediaIndex];
        
        const goToNext = (e) => {
          e.stopPropagation();
          if (activeMediaIndex < allEvidence.length - 1) setActiveMediaIndex(activeMediaIndex + 1);
        };
        const goToPrev = (e) => {
          e.stopPropagation();
          if (activeMediaIndex > 0) setActiveMediaIndex(activeMediaIndex - 1);
        };

        return (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 100,
            display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(5px)'
          }} onClick={() => setActiveMediaIndex(null)}>
            
            {/* Close Button */}
            <button style={{position: 'absolute', top: 24, right: 24, color: 'white', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', zIndex: 101, transition: 'background 0.2s'}} onClick={(e) => { e.stopPropagation(); setActiveMediaIndex(null); }} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
              <X size={24}/>
            </button>

            {/* Prev Button */}
            {activeMediaIndex > 0 && (
              <button style={{position: 'absolute', left: 24, color: 'white', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', zIndex: 101, transition: 'background 0.2s'}} onClick={goToPrev} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
                <ChevronLeft size={32}/>
              </button>
            )}

            {/* Next Button */}
            {activeMediaIndex < allEvidence.length - 1 && (
              <button style={{position: 'absolute', right: 24, color: 'white', background: 'rgba(255,255,255,0.1)', borderRadius: '50%', width: '50px', height: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer', zIndex: 101, transition: 'background 0.2s'}} onClick={goToNext} onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'} onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}>
                <ChevronRight size={32}/>
              </button>
            )}
            
            {/* Media Content */}
            <div style={{maxWidth: '90vw', maxHeight: '90vh', display: 'flex', justifyContent: 'center', alignItems: 'center'}} onClick={(e) => e.stopPropagation()}>
              {activeMediaModal.type === 'video' ? (
                <video key={activeMediaModal.url} src={activeMediaModal.url} controls autoPlay style={{maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 10px 50px rgba(0,0,0,0.5)'}} />
              ) : (
                <img key={activeMediaModal.url} src={activeMediaModal.url} alt="Media content" style={{maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 10px 50px rgba(0,0,0,0.5)'}} />
              )}
            </div>
          </div>
        );
      })}
`;

content = content.replace(oldModalRegex, newModal.trim());

fs.writeFileSync('src/pages/TicketDetail.jsx', content);
