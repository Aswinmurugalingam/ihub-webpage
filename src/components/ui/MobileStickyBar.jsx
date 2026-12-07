import { useScrollThreshold } from '../../hooks/useScrollUi';
import { useNavigate } from 'react-router-dom';
import { m as motion, AnimatePresence } from 'framer-motion';
import Icon from './Icon';
import styles from './MobileStickyBar.module.css';

export default function MobileStickyBar(){const visible=useScrollThreshold(320, '(max-width: 768px)');const navigate=useNavigate();return <AnimatePresence>{visible&&<motion.div className={styles.stickyBar} initial={{y:80,opacity:0}} animate={{y:0,opacity:1}} exit={{y:80,opacity:0}} transition={{type:'spring',stiffness:300,damping:30}}><button className={`${styles.stickyBtn} ${styles.stickyPrimary}`} onClick={()=>navigate('/pickup-delivery#book-repair')}><Icon name="truck" size={18}/>Free Pickup</button><a href="https://wa.me/919025790266?text=Hi%2C%20I%20need%20a%20repair%20quote" target="_blank" rel="noopener" className={`${styles.stickyBtn} ${styles.stickyWa}`}><Icon name="message" size={17}/>WhatsApp</a></motion.div>}</AnimatePresence>}
