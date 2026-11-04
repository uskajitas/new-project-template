import React from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { glass } from '@skin/components/glass';

// The public face: the look's own backdrop shows behind it (the landing scope of the look).

const Hero = styled.section`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 24px;
  text-align: center;
`;

const Panel = styled.div`
  ${glass('card')}
  padding: 36px 44px;
  max-width: 620px;
`;

const Title = styled.h1`
  font-size: clamp(2.5rem, 6vw, 4rem);
  margin: 0 0 12px;
`;

const Sub = styled.p`
  font-size: 1.1rem;
  color: var(--c-textDim);
  margin: 0 0 28px;
`;

const CTA = styled(Link)`
  display: inline-block;
  padding: 12px 24px;
  background: rgb(var(--c-primary-rgb));
  color: white;
  border-radius: var(--wm-radius, 10px);
  font-weight: 600;
  &:hover {
    color: white;
    filter: brightness(1.1);
  }
`;

const Landing: React.FC = () => (
  <Hero>
    <Panel>
      <Title>__PROJECT_NAME__</Title>
            <CTA to="/login">Sign in</CTA>
    </Panel>
  </Hero>
);

export default Landing;
