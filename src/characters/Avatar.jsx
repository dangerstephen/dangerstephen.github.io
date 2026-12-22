import { h } from 'preact';
import { BASE, PHOTO } from '../site.js';
import { RobotMark } from './Marks.jsx';

// Cartoon Stephen. He blinks, and leans toward the cursor (the desk moves everything marked .lean).
// pop: a bigger one whose hair sticks out of the circle, with the robot at his shoulder.
export const Avatar = ({ size, pop, busy, alt = '' }) => (
  <span class={['ava', pop && 'pop', busy && 'busy'].filter(Boolean).join(' ')} style={`width: ${size}px; height: ${size}px`}>
    <span class="disc" />
    <span class="face">
      <span class="lean">
        <img src={BASE + 'assets/avatar.webp'} alt={alt} draggable={false} />
        <img class="wink" src={BASE + 'assets/avatar-blink.webp'} alt="" draggable={false} />
      </span>
    </span>
    {pop && (
      <span class="pal">
        <RobotMark size={size * 0.3} />
      </span>
    )}
  </span>
);

// The cartoon, with the real photo on the back. For people who need to know what he really looks like.
export const TwoFaces = ({ size, real, onFlip }) => (
  <button class="faces" onClick={onFlip} aria-label={real ? 'Show the cartoon' : 'Show the real photo'}>
    {real ? (
      <img
        src={PHOTO}
        alt="Stephen Dangerfield"
        width={size}
        height={size}
        draggable={false}
        style="border-radius: 50%; object-fit: cover; display: block"
      />
    ) : (
      <Avatar size={size} pop alt="Cartoon of Stephen Dangerfield" />
    )}
    <span>{real ? 'Back to the fun one' : 'See the real one'}</span>
  </button>
);
