#!/bin/bash

build() {
    echo 'Building ame-yuki-tab...'
    tsc
    vite build "$@"
}

build "$@"
